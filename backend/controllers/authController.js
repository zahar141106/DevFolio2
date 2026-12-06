const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const pool = require('../config/db');
const { sendVerificationEmail } = require('../services/emailService');
const { validateEmail, validatePassword, validateName } = require('../utils/validation');

const TOKEN_EXPIRES_IN = '7d';
const VERIFICATION_TTL_MS = 15 * 60 * 1000;
const GITHUB_SCOPE = 'read:user user:email repo';

const getFrontendUrl = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
const getBackendUrl = () => (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, '');

const generateToken = (userId, email) => {
  return jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
};

const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const redirectWithOAuthError = (res, error) => {
  const loginUrl = new URL('/login', getFrontendUrl());
  loginUrl.searchParams.set('oauthError', error);
  return res.redirect(loginUrl.toString());
};

const buildGithubRedirectUri = () => `${getBackendUrl()}/api/auth/github/callback`;

const getVerifiedGithubEmail = async (accessToken, profileEmail) => {
  if (profileEmail && validateEmail(profileEmail)) {
    return profileEmail;
  }

  const emailsResponse = await axios.get('https://api.github.com/user/emails', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
    },
  });

  const emails = emailsResponse.data || [];
  const primary = emails.find((item) => item.primary && item.verified);
  const verified = primary || emails.find((item) => item.verified);

  return verified?.email || null;
};

const saveGithubProfile = async (userId, accessToken, profile) => {
  const {
    login,
    avatar_url,
    name,
    bio,
    company,
    location,
    followers,
    following,
    public_repos,
  } = profile;

  await pool.query(
    `UPDATE users SET
       github_token = $1,
       github_username = $2,
       github_avatar_url = $3,
       github_profile_name = $4,
       github_bio = $5,
       github_company = $6,
       github_location = $7,
       github_followers = $8,
       github_following = $9,
       github_public_repos = $10,
       is_verified = true,
       verification_code = NULL,
       verification_expires = NULL
     WHERE id = $11`,
    [accessToken, login, avatar_url, name, bio, company, location, followers, following, public_repos, userId]
  );
};

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!validateName(name)) {
      return res.status(400).json({ message: 'Имя должно содержать минимум 2 символа' });
    }
    if (!validateEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Некорректный email' });
    }
    if (!validatePassword(password)) {
      return res.status(400).json({ message: 'Пароль должен быть не менее 6 символов' });
    }

    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ message: 'Пользователь с таким email уже существует' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    await pool.query(
      `INSERT INTO users (name, email, password_hash, is_verified, verification_code, verification_expires)
       VALUES ($1, $2, $3, false, $4, $5)`,
      [name.trim(), normalizedEmail, passwordHash, verificationCode, expiresAt]
    );

    const mailResult = await sendVerificationEmail(normalizedEmail, verificationCode);

    res.status(201).json({
      message: mailResult.sent
        ? 'Регистрация успешна. Код подтверждения отправлен на вашу почту.'
        : 'Регистрация успешна. SMTP не настроен, код выведен в консоль сервера.',
      email: normalizedEmail,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Ошибка сервера при регистрации' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!validateEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Некорректный email' });
    }
    if (!password) {
      return res.status(400).json({ message: 'Введите пароль' });
    }

    const result = await pool.query(
      'SELECT id, name, email, password_hash, is_verified FROM users WHERE email = $1',
      [normalizedEmail]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Неверные учетные данные' });
    }

    const user = result.rows[0];
    if (!user.is_verified) {
      return res.status(403).json({ message: 'Email не подтвержден. Проверьте почту.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash || '');
    if (!isMatch) {
      return res.status(401).json({ message: 'Неверные учетные данные' });
    }

    const token = generateToken(user.id, user.email);

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        is_verified: user.is_verified,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Ошибка сервера при входе' });
  }
};

const getMe = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, created_at, avatar_url, is_verified,
              github_token,
              github_username, github_avatar_url, github_profile_name,
              github_bio, github_company, github_location, github_followers,
              github_following, github_public_repos
       FROM users WHERE id = $1`,
      [req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const verifyEmail = async (req, res) => {
  const { email, code } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedCode = String(code || '').trim();

  try {
    const result = await pool.query(
      `SELECT id, name, email, verification_code, verification_expires
       FROM users
       WHERE email = $1 AND is_verified = false`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден или уже подтвержден' });
    }

    const user = result.rows[0];
    if (user.verification_code !== normalizedCode) {
      return res.status(400).json({ message: 'Неверный код' });
    }
    if (new Date() > user.verification_expires) {
      return res.status(400).json({ message: 'Код истек. Запросите новый.' });
    }

    await pool.query(
      'UPDATE users SET is_verified = true, verification_code = NULL, verification_expires = NULL WHERE id = $1',
      [user.id]
    );

    const token = generateToken(user.id, user.email);
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        is_verified: true,
      },
    });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ message: 'Ошибка верификации' });
  }
};

const resendVerification = async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  try {
    const user = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND is_verified = false',
      [normalizedEmail]
    );
    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден или уже подтвержден' });
    }

    const newCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    await pool.query(
      'UPDATE users SET verification_code = $1, verification_expires = $2 WHERE email = $3',
      [newCode, expiresAt, normalizedEmail]
    );

    const mailResult = await sendVerificationEmail(normalizedEmail, newCode);
    res.json({
      message: mailResult.sent
        ? 'Новый код отправлен на почту'
        : 'SMTP не настроен, новый код выведен в консоль сервера',
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ message: 'Ошибка отправки кода' });
  }
};

const startGithubAuth = (req, res) => {
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
    return redirectWithOAuthError(res, 'github_config');
  }

  const state = jwt.sign(
    { provider: 'github', nonce: crypto.randomBytes(16).toString('hex') },
    process.env.JWT_SECRET,
    { expiresIn: '10m' }
  );

  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', process.env.GITHUB_CLIENT_ID);
  url.searchParams.set('redirect_uri', buildGithubRedirectUri());
  url.searchParams.set('scope', GITHUB_SCOPE);
  url.searchParams.set('state', state);

  return res.redirect(url.toString());
};

const handleGithubCallback = async (req, res) => {
  const { code, state } = req.query;

  if (!code || !state) {
    return redirectWithOAuthError(res, 'github_missing_code');
  }

  try {
    jwt.verify(state, process.env.JWT_SECRET);

    const tokenPayload = new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: buildGithubRedirectUri(),
    });

    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      tokenPayload,
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    const accessToken = tokenResponse.data?.access_token;
    if (!accessToken) {
      return redirectWithOAuthError(res, 'github_token');
    }

    const profileResponse = await axios.get('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
      },
    });
    const profile = profileResponse.data;
    const email = await getVerifiedGithubEmail(accessToken, profile.email);

    if (!email) {
      return redirectWithOAuthError(res, 'github_email');
    }

    const existing = await pool.query('SELECT id, name, email FROM users WHERE email = $1', [email]);
    let user;

    if (existing.rows.length > 0) {
      user = existing.rows[0];
      await pool.query(
        'UPDATE users SET name = COALESCE(NULLIF($1, \'\'), name) WHERE id = $2',
        [profile.name || profile.login, user.id]
      );
    } else {
      const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      const created = await pool.query(
        `INSERT INTO users (name, email, password_hash, is_verified)
         VALUES ($1, $2, $3, true)
         RETURNING id, name, email`,
        [profile.name || profile.login, email, randomPasswordHash]
      );
      user = created.rows[0];
    }

    await saveGithubProfile(user.id, accessToken, profile);

    const token = generateToken(user.id, email);
    const successUrl = new URL('/auth/success', getFrontendUrl());
    successUrl.searchParams.set('token', token);

    return res.redirect(successUrl.toString());
  } catch (error) {
    console.error('GitHub OAuth error:', error.response?.data || error.message);
    return redirectWithOAuthError(res, 'github_auth');
  }
};

module.exports = {
  register,
  login,
  getMe,
  verifyEmail,
  resendVerification,
  startGithubAuth,
  handleGithubCallback,
};

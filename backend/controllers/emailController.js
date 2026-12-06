const nodemailer = require('nodemailer');
const pool = require('../config/db');

const transporter = nodemailer.createTransport({
  service: 'gmail', // или другой
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Отправка кода подтверждения
const sendVerificationCode = async (req, res) => {
  const { email } = req.body;
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 минут

  await pool.query('INSERT INTO email_verifications (email, code, expires_at) VALUES ($1, $2, $3)', [email, code, expiresAt]);

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Подтверждение email',
    text: `Ваш код подтверждения: ${code}. Действителен 15 минут.`,
  });

  res.json({ message: 'Code sent' });
};

// Проверка кода
const verifyCode = async (req, res) => {
  const { email, code } = req.body;
  const result = await pool.query('SELECT * FROM email_verifications WHERE email = $1 AND code = $2 AND expires_at > NOW()', [email, code]);
  if (result.rows.length === 0) return res.status(400).json({ message: 'Неверный или просроченный код' });

  await pool.query('DELETE FROM email_verifications WHERE email = $1', [email]);
  await pool.query('UPDATE users SET email_verified = TRUE WHERE email = $1', [email]);

  res.json({ message: 'Email подтверждён' });
};
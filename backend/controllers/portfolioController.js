const pool = require('../config/db');
const { randomUUID } = require('crypto');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

let customLayoutColumnReady = false;
let githubAiAnalysisColumnReady = false;

const ensureCustomLayoutColumn = async () => {
  if (customLayoutColumnReady) return;
  await pool.query(`
    ALTER TABLE user_portfolios
    ADD COLUMN IF NOT EXISTS custom_layout JSONB
  `);
  customLayoutColumnReady = true;
};

const ensureGithubDataAiAnalysisColumn = async () => {
  if (githubAiAnalysisColumnReady) return;
  await pool.query(`
    ALTER TABLE github_data
    ADD COLUMN IF NOT EXISTS ai_analysis JSONB
  `);
  githubAiAnalysisColumnReady = true;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads/portfolio-avatars';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `portfolio-${req.userId}-${unique}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads are allowed'));
    }
    cb(null, true);
  }
});

const getPortfolioSettings = async (req, res) => {
  try {
    await ensureCustomLayoutColumn();
    const userId = req.userId;
    let result = await pool.query(
      `SELECT id, template_id, display_name, portfolio_avatar_url, selected_repos, public_slug, custom_layout
       FROM user_portfolios WHERE user_id = $1`,
      [userId]
    );

    let settings = result.rows[0];
    if (!settings) {
      const slug = randomUUID().slice(0, 8);
      const insert = await pool.query(
        `INSERT INTO user_portfolios (user_id, template_id, display_name, selected_repos, public_slug, custom_layout)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, template_id, display_name, portfolio_avatar_url, selected_repos, public_slug, custom_layout`,
        [userId, 1, null, JSON.stringify([]), slug, null]
      );
      settings = insert.rows[0];
    }

    res.json(settings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching portfolio settings' });
  }
};

const updatePortfolioSettings = async (req, res) => {
  try {
    await ensureCustomLayoutColumn();
    const userId = req.userId;
    const { displayName, selectedRepos, templateId, customLayout } = req.body;
    const serializedLayout = customLayout === undefined || customLayout === null
      ? null
      : JSON.stringify(customLayout);

    await pool.query(
      `UPDATE user_portfolios
       SET display_name = COALESCE($1, display_name),
           selected_repos = COALESCE($2, selected_repos),
           template_id = COALESCE($3, template_id),
           custom_layout = COALESCE($4::jsonb, custom_layout)
       WHERE user_id = $5`,
      [displayName, selectedRepos ? JSON.stringify(selectedRepos) : null, templateId, serializedLayout, userId]
    );

    res.json({ message: 'Portfolio settings updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating portfolio settings' });
  }
};

const uploadPortfolioAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const avatarUrl = `/uploads/portfolio-avatars/${req.file.filename}`;
    const userId = req.userId;
    await pool.query('UPDATE user_portfolios SET portfolio_avatar_url = $1 WHERE user_id = $2', [avatarUrl, userId]);
    res.json({ message: 'Portfolio avatar uploaded', avatarUrl });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error uploading portfolio avatar' });
  }
};

const getPublicPortfolio = async (req, res) => {
  try {
    await ensureCustomLayoutColumn();
    await ensureGithubDataAiAnalysisColumn();
    const { slug } = req.params;
    const portfolioResult = await pool.query(
      `SELECT user_id, template_id, display_name, portfolio_avatar_url, selected_repos, custom_layout
       FROM user_portfolios WHERE public_slug = $1`,
      [slug]
    );

    if (portfolioResult.rows.length === 0) {
      return res.status(404).json({ message: 'Portfolio not found' });
    }

    const portfolio = portfolioResult.rows[0];
    const userId = portfolio.user_id;

    const userResult = await pool.query(
      `SELECT github_username, github_avatar_url, github_profile_name, github_bio,
              github_followers, github_following, github_public_repos
       FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    const user = userResult.rows[0];

    const reposResult = await pool.query(
      `SELECT repos, languages_stats, main_language, ai_analysis
       FROM github_data WHERE user_id = $1`,
      [userId]
    );

    let repos = [];
    let languagesStats = {};
    let mainLanguage = null;
    let aiAnalysis = [];
    if (reposResult.rows.length > 0) {
      const data = reposResult.rows[0];
      const allRepos = Array.isArray(data.repos) ? data.repos : [];
      languagesStats = data.languages_stats || {};
      mainLanguage = data.main_language;
      aiAnalysis = Array.isArray(data.ai_analysis) ? data.ai_analysis : [];
      const selected = Array.isArray(portfolio.selected_repos) ? portfolio.selected_repos : [];
      repos = selected.length > 0
        ? allRepos.filter((repo) => selected.includes(repo.full_name) || selected.includes(repo.name))
        : allRepos;
    }

    res.json({
      portfolio: {
        displayName: portfolio.display_name || user.github_profile_name || user.github_username,
        avatarUrl: portfolio.portfolio_avatar_url || user.github_avatar_url,
        githubUsername: user.github_username,
        bio: user.github_bio,
        followers: user.github_followers,
        following: user.github_following,
        publicRepos: user.github_public_repos
      },
      repos,
      languagesStats,
      mainLanguage,
      aiAnalysis,
      ai_analysis: aiAnalysis,
      templateId: portfolio.template_id,
      customLayout: portfolio.custom_layout || null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching public portfolio' });
  }
};

module.exports = {
  getPortfolioSettings,
  updatePortfolioSettings,
  uploadPortfolioAvatar,
  getPublicPortfolio,
  upload
};

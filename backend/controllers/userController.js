const pool = require('../config/db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Настройка хранилища для аватаров
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads/avatars';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${req.userId}-${unique}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// Обновление профиля (имя)
const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { name } = req.body;
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Имя должно содержать минимум 2 символа' });
    }
    await pool.query('UPDATE users SET name = $1 WHERE id = $2', [name.trim(), userId]);
    res.json({ message: 'Profile updated', name });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating profile' });
  }
};

// Загрузка аватара
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const userId = req.userId;
    await pool.query('UPDATE users SET avatar_url = $1 WHERE id = $2', [avatarUrl, userId]);
    res.json({ message: 'Avatar uploaded', avatarUrl });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error uploading avatar' });
  }
};

// Получение данных профиля (уже есть в authController getMe, но можно расширить)
const getProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const result = await pool.query('SELECT id, name, email, avatar_url, github_username, github_avatar_url, github_profile_name, github_bio, github_company, github_location, github_followers, github_following, github_public_repos FROM users WHERE id = $1', [userId]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching profile' });
  }
};

module.exports = { updateProfile, uploadAvatar, getProfile, upload };
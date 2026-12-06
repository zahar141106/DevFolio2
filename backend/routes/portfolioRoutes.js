const express = require('express');
const {
  getPortfolioSettings,
  updatePortfolioSettings,
  uploadPortfolioAvatar,
  getPublicPortfolio,
  upload
} = require('../controllers/portfolioController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/settings', authenticateToken, getPortfolioSettings);
router.put('/settings', authenticateToken, updatePortfolioSettings);
router.post('/avatar', authenticateToken, upload.single('avatar'), uploadPortfolioAvatar);
router.get('/public/:slug', getPublicPortfolio);

module.exports = router;
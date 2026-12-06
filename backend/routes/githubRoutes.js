const express = require('express');
const { syncGithubData, getGithubData } = require('../controllers/githubController');
const { authenticateToken } = require('../middleware/auth');
const { analyzeUserRepos, getAIAnalysis } = require('../controllers/aiController');

const router = express.Router();

router.post('/analyze', authenticateToken, analyzeUserRepos);
router.get('/analyze', authenticateToken, getAIAnalysis);
router.post('/sync', authenticateToken, syncGithubData);
router.get('/data', authenticateToken, getGithubData);

module.exports = router;
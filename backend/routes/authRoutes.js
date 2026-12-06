const express = require('express');
const {
  register,
  login,
  getMe,
  verifyEmail,
  resendVerification,
  startGithubAuth,
  handleGithubCallback,
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { verifyAndSaveToken } = require('../controllers/githubTokenController');
const { updateProfile, uploadAvatar, getProfile, upload } = require('../controllers/userController');

const router = express.Router();

router.put('/user/profile', authenticateToken, updateProfile);
router.post('/user/avatar', authenticateToken, upload.single('avatar'), uploadAvatar);
router.get('/user/profile', authenticateToken, getProfile);
router.post('/user/github-token', authenticateToken, verifyAndSaveToken);
router.post('/register', register);
router.post('/login', login);
router.get('/auth/github', startGithubAuth);
router.get('/auth/github/callback', handleGithubCallback);
router.get('/me', authenticateToken, getMe);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);

module.exports = router;

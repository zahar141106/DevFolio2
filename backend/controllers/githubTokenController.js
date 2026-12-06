const axios = require('axios');
const pool = require('../config/db');

const verifyAndSaveToken = async (req, res) => {
    const { githubToken } = req.body;
    const userId = req.userId;

    if (!githubToken) {
        return res.status(400).json({ message: 'GitHub token is required' });
    }

    try {
        // 1. Проверяем токен, получая данные пользователя из GitHub API
        const userResponse = await axios.get('https://api.github.com/user', {
            headers: { Authorization: `Bearer ${githubToken}` }
        });
        const { login, avatar_url, name, bio, company, location, followers, following, public_repos } = userResponse.data;

        // 2. Сохраняем токен и данные профиля в базу данных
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
                github_public_repos = $10
            WHERE id = $11`,
            [githubToken, login, avatar_url, name, bio, company, location, followers, following, public_repos, userId]
        );

        res.json({
            message: 'GitHub token verified and profile saved',
            user: {
                github_token: githubToken,
                github_username: login,
                github_avatar_url: avatar_url,
                github_profile_name: name,
                github_bio: bio,
                github_company: company,
                github_location: location,
                github_followers: followers,
                github_following: following,
                github_public_repos: public_repos
            }
        });
    } catch (error) {
        console.error(error);
        res.status(401).json({ message: 'Invalid GitHub token' });
    }
};

module.exports = { verifyAndSaveToken };

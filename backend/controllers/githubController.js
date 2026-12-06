const pool = require('../config/db');
const axios = require('axios');
const { fetchUserReposWithToken, prepareGithubData } = require('../services/githubService');
const { getProficiencyLevel } = require('../utils/languageAnalyzer');

const buildRepoStats = (repos = []) => {
  const list = Array.isArray(repos) ? repos : [];

  return {
    total: list.length,
    public: list.filter((repo) => repo.visibility !== 'private').length,
    private: list.filter((repo) => repo.visibility === 'private').length,
    forks: list.filter((repo) => repo.is_fork || repo.fork).length,
    sources: list.filter((repo) => !(repo.is_fork || repo.fork)).length,
    owned: list.filter((repo) => repo.is_owner).length,
    collaborative: list.filter((repo) => repo.is_owner === false).length,
  };
};


const syncGithubData = async (req, res) => {
  try {
    const userId = req.userId;

    // Получаем токен из таблицы users
    const userResult = await pool.query(
      'SELECT github_token FROM users WHERE id = $1',
      [userId]
    );
    const githubToken = userResult.rows[0]?.github_token;

    if (!githubToken) {
      return res.status(400).json({ message: 'GitHub token not found. Please add it in your profile.' });
    }

    // Получаем информацию о пользователе GitHub через токен
    let githubUsername;
    try {
      const userResponse = await axios.get('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${githubToken}` }
      });
      githubUsername = userResponse.data.login;
    } catch (err) {
      console.error('Failed to fetch GitHub user info:', err.response?.data || err.message);
      return res.status(401).json({ message: 'Invalid GitHub token or unable to fetch user info' });
    }

    // Обновляем github_username в таблице users (на всякий случай)
    await pool.query(
      'UPDATE users SET github_username = $1 WHERE id = $2',
      [githubUsername, userId]
    );

    // Получаем репозитории через токен
    const repos = await fetchUserReposWithToken(githubToken, githubUsername);
    if (!repos || repos.length === 0) {
      return res.status(404).json({ message: 'No repositories found for this user.' });
    }

    const githubData = prepareGithubData(repos, githubUsername);
    const proficiency = getProficiencyLevel(githubData.languages_stats, githubData.main_language);
    githubData.proficiency = proficiency;

    // В профиле показываем то же количество, что и на dashboard: все синхронизированные репозитории, включая forks.
    await pool.query(
      'UPDATE users SET github_public_repos = $1 WHERE id = $2',
      [githubData.repo_stats?.total || githubData.repos.length, userId]
    );

    // Сохраняем данные в таблицу github_data
    await pool.query(
      `INSERT INTO github_data (user_id, github_username, repos, languages_stats, main_language, last_updated)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         github_username = EXCLUDED.github_username,
         repos = EXCLUDED.repos,
         languages_stats = EXCLUDED.languages_stats,
         main_language = EXCLUDED.main_language,
         last_updated = NOW()`,
      [userId, githubUsername, JSON.stringify(githubData.repos), JSON.stringify(githubData.languages_stats), githubData.main_language]
    );

    res.json({ message: 'GitHub data synced', data: githubData });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ message: 'Error syncing GitHub data', error: error.message });
  }
};

const getGithubData = async (req, res) => {
  try {
    const userId = req.userId;
    const result = await pool.query(
      'SELECT github_username, repos, languages_stats, main_language, last_updated FROM github_data WHERE user_id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No GitHub data found. Please sync first.' });
    }
    const data = result.rows[0];
    const repos = Array.isArray(data.repos) ? data.repos : [];
    const repoStats = buildRepoStats(repos);
    const proficiency = getProficiencyLevel(data.languages_stats, data.main_language);
    res.json({
      ...data,
      repo_stats: repoStats,
      total_repos: repoStats.total,
      forked_repos_count: repoStats.forks,
      source_repos_count: repoStats.sources,
      proficiency,
    });
  } catch (error) {
    console.error('Fetch error:', error);
    res.status(500).json({ message: 'Error fetching GitHub data' });
  }
};

module.exports = { syncGithubData, getGithubData };
const pool = require('../config/db');
const { analyzeRepository } = require('../services/aiAnalysisService');

const parseRepos = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value);
  } catch (_) {
    return [];
  }
};

const analyzeUserRepos = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await pool.query(
      'SELECT repos FROM github_data WHERE user_id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Нет синхронизированных репозиториев. Сначала выполните синхронизацию GitHub.',
      });
    }

    const repos = parseRepos(result.rows[0].repos);
    const topRepos = [...repos]
      .sort((a, b) => {
        const scoreA = (a.activity_score || 0) + (a.stars || 0) * 2 + (a.readme_excerpt ? 20 : 0);
        const scoreB = (b.activity_score || 0) + (b.stars || 0) * 2 + (b.readme_excerpt ? 20 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 4);

    const analyses = [];

    for (const repo of topRepos) {
      const analysis = await analyzeRepository(repo);
      analyses.push({
        repoName: repo.name,
        analysis: analysis.analysis,
        skillLevel: analysis.skillLevel,
        keyTechnologies: analysis.keyTechnologies,
        signals: analysis.signals,
      });
    }

    await pool.query(
      'UPDATE github_data SET ai_analysis = $1 WHERE user_id = $2',
      [JSON.stringify(analyses), userId]
    );

    res.json({ analyses });
  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({ message: 'Ошибка при анализе репозиториев', error: error.message });
  }
};

const getAIAnalysis = async (req, res) => {
  try {
    const userId = req.userId;
    const result = await pool.query(
      'SELECT ai_analysis FROM github_data WHERE user_id = $1',
      [userId]
    );
    if (result.rows.length === 0 || !result.rows[0].ai_analysis) {
      return res.status(404).json({
        message: 'Анализ не найден. Запустите AI-анализ после синхронизации GitHub.',
      });
    }
    res.json({ analyses: result.rows[0].ai_analysis });
  } catch (error) {
    console.error('AI analysis fetch error:', error);
    res.status(500).json({ message: 'Ошибка получения анализа' });
  }
};

module.exports = { analyzeUserRepos, getAIAnalysis };

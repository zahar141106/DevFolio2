const axios = require('axios');
require('dotenv').config({ quiet: true });

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';

const MODELS = [
  'deepseek/deepseek-v4-flash:free',
  'google/gemma-4-31b-it:free',
  'microsoft/phi-3-mini-128k:free',
  'mistralai/mistral-7b-instruct:free',
  'meta-llama/llama-3.2-3b-instruct:free',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callModel(model, prompt, retries = 2) {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const response = await axios.post(
        `${OPENROUTER_BASE_URL}/chat/completions`,
        {
          model,
          messages: [
            {
              role: 'system',
              content: 'Ты помощник для анализа IT-портфолио. Отвечай только валидным JSON без markdown.',
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.25,
          max_tokens: 700,
        },
        {
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const content = response.data?.choices?.[0]?.message?.content;
      if (content) return content;
      throw new Error('Empty response');
    } catch (error) {
      const status = error.response?.status;
      const errMsg = error.response?.data?.error?.message || error.message;
      console.warn(`[${model}] попытка ${attempt}/${retries}: ${status || ''} ${errMsg}`);
      if (attempt === retries) throw error;
      await sleep(1000 * attempt);
    }
  }
}

const compactRepoForPrompt = (repo) => ({
  name: repo.name,
  description: repo.description || '',
  language: repo.language || '',
  languages: repo.languages || {},
  topics: repo.topics || [],
  stars: repo.stars || 0,
  forks: repo.forks || 0,
  openIssues: repo.open_issues || 0,
  license: repo.license || '',
  homepage: repo.homepage || '',
  defaultBranch: repo.default_branch || '',
  updatedAt: repo.updated_at || '',
  pushedAt: repo.pushed_at || '',
  readmeExcerpt: String(repo.readme_excerpt || '').slice(0, 3500),
});

async function analyzeRepository(repo) {
  const repoData = typeof repo === 'string' ? { name: repo } : compactRepoForPrompt(repo);
  const repoName = repoData.name || 'repository';

  const prompt = `
Проанализируй GitHub-репозиторий на основе расширенных данных API, а не только названия.

Данные репозитория:
${JSON.stringify(repoData, null, 2)}

Верни строго JSON:
{
  "analysis": "2-3 предложения: цель проекта, что уже понятно по README/темам/языкам, чем проект полезен для портфолио",
  "skillLevel": "Junior/Middle/Senior",
  "keyTechnologies": ["технология1", "технология2", "технология3"],
  "signals": ["сильный сигнал 1", "сильный сигнал 2"]
}
`;

  let lastError = null;
  for (const model of MODELS) {
    try {
      const raw = await callModel(model, prompt);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        if (result.analysis && result.skillLevel) {
          return {
            analysis: result.analysis,
            skillLevel: result.skillLevel,
            keyTechnologies: Array.isArray(result.keyTechnologies) ? result.keyTechnologies : [],
            signals: Array.isArray(result.signals) ? result.signals : [],
          };
        }
      }
      console.warn(`[${model}] модель вернула невалидный JSON: ${raw.substring(0, 120)}`);
    } catch (error) {
      lastError = error;
      console.warn(`[${model}] анализ не выполнен: ${error.message}`);
    }
  }

  console.error(`Все модели недоступны для ${repoName}`, lastError?.message);
  return {
    analysis: `Проект "${repoName}" временно недоступен для AI-анализа. Данные GitHub сохранены, попробуйте запустить анализ позже.`,
    skillLevel: 'Unknown',
    keyTechnologies: [],
    signals: [],
  };
}

module.exports = { analyzeRepository };

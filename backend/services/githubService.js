const axios = require('axios');

const GITHUB_API = 'https://api.github.com';
const MAX_REPOS = Number(process.env.GITHUB_MAX_REPOS || 1000);
const MAX_README_CHARS = Number(process.env.GITHUB_README_CHARS || 6000);

const normalizeExternalUrl = (value = '') => {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url.replace(/^\/+/, '')}`;
};

const isGithubPagesUrl = (value = '') => /(^https?:\/\/)?[a-z0-9-]+\.github\.io(\/|$)/i.test(String(value || '').trim());

const githubHeaders = (accessToken, accept = 'application/vnd.github+json') => ({
  Accept: accept,
  ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
});

const mapWithConcurrency = async (items, limit, mapper) => {
  const results = new Array(items.length);
  let cursor = 0;

  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  });

  await Promise.all(workers);
  return results;
};

const uniqRepos = (repos = []) => {
  const map = new Map();

  repos.forEach((repo) => {
    if (!repo) return;
    const key = repo.id || repo.full_name || `${repo.owner?.login || ''}/${repo.name || ''}`;
    if (!key) return;

    const previous = map.get(key) || {};
    map.set(key, { ...previous, ...repo });
  });

  return Array.from(map.values());
};

const fetchPaginatedRepos = async (url, accessToken, extraParams = {}) => {
  const repos = [];
  let page = 1;

  while (repos.length < MAX_REPOS) {
    const perPage = Math.min(100, MAX_REPOS - repos.length);
    const response = await axios.get(url, {
      params: {
        per_page: perPage,
        page,
        sort: 'updated',
        direction: 'desc',
        ...extraParams,
      },
      headers: githubHeaders(accessToken),
    });

    const pageItems = Array.isArray(response.data) ? response.data : [];
    repos.push(...pageItems);

    if (pageItems.length < perPage || repos.length >= MAX_REPOS) {
      break;
    }

    page += 1;
  }

  return repos;
};

const fetchRepoLanguages = async (accessToken, fullName) => {
  try {
    const response = await axios.get(`${GITHUB_API}/repos/${fullName}/languages`, {
      headers: githubHeaders(accessToken),
    });
    return response.data || {};
  } catch (error) {
    console.warn(`GitHub languages skipped for ${fullName}:`, error.response?.status || error.message);
    return {};
  }
};

const fetchRepoPages = async (accessToken, fullName) => {
  try {
    const response = await axios.get(`${GITHUB_API}/repos/${fullName}/pages`, {
      headers: githubHeaders(accessToken),
    });

    const status = response.data?.status || 'unknown';
    const htmlUrl = response.data?.html_url || '';
    const isReady = status === 'built' && Boolean(htmlUrl);

    return {
      url: isReady ? htmlUrl : '',
      html_url: htmlUrl,
      status,
      available: isReady,
      reason: isReady
        ? 'GitHub Pages опубликован и готов к просмотру.'
        : `GitHub Pages найден, но пока недоступен. Статус сборки: ${status}.`,
      source: response.data?.source || null,
      build_type: response.data?.build_type || null,
    };
  } catch (error) {
    const statusCode = error.response?.status;

    if (statusCode === 404) {
      return {
        url: '',
        html_url: '',
        status: 'not_found',
        available: false,
        reason: 'GitHub Pages не включён для этого репозитория. Нужно открыть Settings → Pages и выбрать источник публикации.',
        source: null,
        build_type: null,
      };
    }

    if (statusCode === 403) {
      return {
        url: '',
        html_url: '',
        status: 'forbidden',
        available: false,
        reason: 'GitHub API не разрешил проверить Pages. Проверьте права токена repo/read:user или доступ к приватному репозиторию.',
        source: null,
        build_type: null,
      };
    }

    console.warn(`GitHub Pages skipped for ${fullName}:`, statusCode || error.message);
    return {
      url: '',
      html_url: '',
      status: 'unknown',
      available: false,
      reason: `Не удалось проверить GitHub Pages: ${statusCode || error.message}`,
      source: null,
      build_type: null,
    };
  }
};

const fetchRepoReadme = async (accessToken, fullName) => {
  try {
    const response = await axios.get(`${GITHUB_API}/repos/${fullName}/readme`, {
      headers: githubHeaders(accessToken, 'application/vnd.github.raw'),
      responseType: 'text',
      transformResponse: [(data) => data],
    });

    return String(response.data || '').slice(0, MAX_README_CHARS);
  } catch (error) {
    if (error.response?.status !== 404) {
      console.warn(`GitHub README skipped for ${fullName}:`, error.response?.status || error.message);
    }
    return '';
  }
};

const enrichRepository = async (repo, accessToken) => {
  const fullName = repo.full_name || `${repo.owner?.login}/${repo.name}`;
  const [languages, readme, pages] = await Promise.all([
    fetchRepoLanguages(accessToken, fullName),
    fetchRepoReadme(accessToken, fullName),
    fetchRepoPages(accessToken, fullName),
  ]);

  return {
    ...repo,
    languages,
    readme_excerpt: readme,
    github_pages: pages,
  };
};

const fetchUserReposWithToken = async (accessToken, username = '') => {
  try {
    // /user/repos returns repositories the token can access: owned, collaborator and organization repos.
    // /users/:username/repos?type=all is added as a safety net for public owned repositories,
    // including forked repositories that should be visible in the portfolio.
    const [accessibleRepos, publicProfileRepos] = await Promise.all([
      fetchPaginatedRepos(`${GITHUB_API}/user/repos`, accessToken, {
        affiliation: 'owner,collaborator,organization_member',
        visibility: 'all',
      }),
      username
        ? fetchPaginatedRepos(`${GITHUB_API}/users/${username}/repos`, accessToken, { type: 'all' })
        : Promise.resolve([]),
    ]);

    const repos = uniqRepos([...accessibleRepos, ...publicProfileRepos]);
    return mapWithConcurrency(repos, 4, (repo) => enrichRepository(repo, accessToken));
  } catch (error) {
    console.error('GitHub API error:', error.response?.status, error.response?.data || error.message);
    throw new Error('Failed to fetch repositories');
  }
};

const fetchUserReposByUsername = async (username) => {
  try {
    const repos = await fetchPaginatedRepos(`${GITHUB_API}/users/${username}/repos`, null, {
      type: 'all',
    });
    return mapWithConcurrency(uniqRepos(repos), 4, (repo) => enrichRepository(repo, null));
  } catch (error) {
    console.error('GitHub API error:', error.response?.status, error.response?.data || error.message);
    throw new Error('Failed to fetch repositories');
  }
};

const analyzeLanguages = (repos) => {
  const langStats = {};

  repos.forEach((repo) => {
    const languages = repo.languages || {};
    const languageEntries = Object.entries(languages);

    if (languageEntries.length > 0) {
      languageEntries.forEach(([language, bytes]) => {
        langStats[language] = (langStats[language] || 0) + Number(bytes || 0);
      });
      return;
    }

    if (repo.language) {
      langStats[repo.language] = (langStats[repo.language] || 0) + Number(repo.size || 1);
    }
  });

  const sorted = Object.entries(langStats).sort((a, b) => b[1] - a[1]);
  const mainLanguage = sorted.length > 0 ? sorted[0][0] : 'Unknown';

  return { langStats, mainLanguage };
};

const getActivityScore = (repo) => {
  const pushedAt = repo.pushed_at ? new Date(repo.pushed_at).getTime() : 0;
  const daysSincePush = pushedAt ? Math.max(1, (Date.now() - pushedAt) / (1000 * 60 * 60 * 24)) : 365;
  const recency = Math.max(0, 100 - daysSincePush);
  const popularity = Math.min(100, (repo.stargazers_count || 0) * 8 + (repo.forks_count || 0) * 5);

  return Math.round(Math.min(100, recency * 0.65 + popularity * 0.35));
};

const prepareGithubData = (repos, githubUsername) => {
  const normalizedRepos = uniqRepos(repos);
  const { langStats, mainLanguage } = analyzeLanguages(normalizedRepos);
  const reposData = normalizedRepos.map((repo) => {
    const ownerLogin = repo.owner?.login || '';
    const isOwnedByUser = ownerLogin.toLowerCase() === String(githubUsername || '').toLowerCase();
    const pagesStatus = repo.github_pages?.status || 'not_found';
    const pagesReason = repo.github_pages?.reason || '';
    const pagesUrl = pagesStatus === 'built' ? normalizeExternalUrl(repo.github_pages?.url || '') : '';
    const rawHomepage = normalizeExternalUrl(repo.homepage || '');
    const homepageUrl = rawHomepage && !(isGithubPagesUrl(rawHomepage) && !pagesUrl) ? rawHomepage : '';
    const launchStatus = pagesUrl
      ? 'github-pages'
      : homepageUrl
        ? 'homepage'
        : pagesStatus && pagesStatus !== 'built'
          ? `pages-${pagesStatus}`
          : 'not-configured';

    return {
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      owner_login: ownerLogin,
      is_owner: isOwnedByUser,
      description: repo.description,
      language: repo.language,
      languages: repo.languages || {},
      topics: repo.topics || [],
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      watchers: repo.watchers_count,
      open_issues: repo.open_issues_count,
      size: repo.size,
      html_url: repo.html_url,
      homepage: rawHomepage,
      pages_url: pagesUrl,
      pages_status: pagesStatus,
      pages_reason: pagesReason,
      pages_build_type: repo.github_pages?.build_type || null,
      pages_source: repo.github_pages?.source || null,
      pages_available: Boolean(pagesUrl),
      launch_status: launchStatus,
      launch_url: pagesUrl || homepageUrl,
      launch_source: pagesUrl ? 'GitHub Pages' : homepageUrl ? 'Homepage' : null,
      license: repo.license?.spdx_id || repo.license?.name || null,
      visibility: repo.visibility,
      archived: repo.archived,
      fork: Boolean(repo.fork),
      is_fork: Boolean(repo.fork),
      default_branch: repo.default_branch,
      created_at: repo.created_at,
      pushed_at: repo.pushed_at,
      updated_at: repo.updated_at,
      readme_excerpt: repo.readme_excerpt || '',
      activity_score: getActivityScore(repo),
    };
  });

  const repoStats = {
    total: reposData.length,
    public: reposData.filter((repo) => repo.visibility !== 'private').length,
    private: reposData.filter((repo) => repo.visibility === 'private').length,
    forks: reposData.filter((repo) => repo.is_fork || repo.fork).length,
    sources: reposData.filter((repo) => !(repo.is_fork || repo.fork)).length,
    owned: reposData.filter((repo) => repo.is_owner).length,
    collaborative: reposData.filter((repo) => !repo.is_owner).length,
  };

  return {
    github_username: githubUsername,
    repos: reposData,
    repo_stats: repoStats,
    total_repos: repoStats.total,
    forked_repos_count: repoStats.forks,
    source_repos_count: repoStats.sources,
    languages_stats: langStats,
    main_language: mainLanguage,
  };
};

module.exports = {
  fetchUserReposWithToken,
  fetchUserReposByUsername,
  analyzeLanguages,
  prepareGithubData,
};

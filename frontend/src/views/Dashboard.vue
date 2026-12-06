<template>
  <div class="dashboard">
    <header class="page-header">
      <div>
        <p class="eyebrow">Portfolio builder</p>
        <h1>Мое портфолио</h1>
        <p class="lead">Синхронизируйте GitHub, выберите проекты и проверьте AI-анализ на основе реальных данных репозиториев.</p>
      </div>
      <button class="secondary-button" type="button" @click="goToPreview">Просмотр</button>
    </header>

    <section class="sync-panel">
      <div>
        <p class="section-label">GitHub API</p>
        <h2>Синхронизация репозиториев</h2>
        <p v-if="hasGithubToken">
          API считывает названия, описания, README, topics, языки, активность, лицензии и метрики репозиториев.
        </p>
        <p v-else>
          GitHub еще не подключен. Войдите через GitHub или добавьте token в профиле, чтобы подтянуть данные.
        </p>
      </div>

      <div class="sync-actions">
        <button v-if="hasGithubToken" class="primary-button" type="button" :disabled="syncing" @click="syncRepos">
          {{ syncing ? 'Синхронизация...' : 'Синхронизировать' }}
        </button>
        <router-link v-else class="primary-link" to="/profile">Подключить GitHub</router-link>
        <p v-if="syncError" class="message error">{{ syncError }}</p>
        <p v-if="syncMessage" class="message success">{{ syncMessage }}</p>
      </div>
    </section>

    <div class="tabs">
      <button class="tab-button" :class="{ active: activeTab === 'stats' }" @click="activeTab = 'stats'">Статистика</button>
      <button class="tab-button" :class="{ active: activeTab === 'settings' }" @click="activeTab = 'settings'">Настройки портфолио</button>
    </div>

    <section v-if="activeTab === 'stats' && githubData" class="stats-layout">
      <div class="metric-grid">
        <article class="metric">
          <span>Всего репозиториев</span>
          <strong>{{ reposCount }}</strong>
        </article>
        <article class="metric">
          <span>Форк-репозиториев</span>
          <strong>{{ forkedReposCount }}</strong>
        </article>
        <article class="metric">
          <span>Звезд</span>
          <strong>{{ totalStars }}</strong>
        </article>
        <article class="metric">
          <span>Получено форков</span>
          <strong>{{ totalForks }}</strong>
        </article>
        <article class="metric">
          <span>Основной язык</span>
          <strong>{{ githubData.main_language || 'Unknown' }}</strong>
        </article>
        <article class="metric">
          <span>Уровень</span>
          <strong>{{ proficiency }}</strong>
        </article>
      </div>

      <div class="content-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <p class="section-label">Languages</p>
              <h2>Распределение языков</h2>
            </div>
          </div>
          <div class="lang-list">
            <div v-for="(size, lang) in topLanguages" :key="lang" class="lang-row">
              <div class="lang-meta">
                <span>{{ lang }}</span>
                <strong>{{ percent(lang).toFixed(1) }}%</strong>
              </div>
              <div class="lang-track">
                <div class="lang-fill" :style="{ width: percent(lang) + '%' }"></div>
              </div>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <div>
              <p class="section-label">API coverage</p>
              <h2>Что считано</h2>
            </div>
          </div>
          <div class="coverage-grid">
            <div>
              <span>README</span>
              <strong>{{ apiInsights.withReadme }}</strong>
            </div>
            <div>
              <span>Topics</span>
              <strong>{{ apiInsights.withTopics }}</strong>
            </div>
            <div>
              <span>Языковой breakdown</span>
              <strong>{{ apiInsights.withLanguages }}</strong>
            </div>
          </div>
        </section>
      </div>

      <section class="panel">
        <div class="panel-header">
          <div>
            <p class="section-label">Repositories</p>
            <h2>Лучшие репозитории</h2>
          </div>
        </div>

        <div class="repo-list">
          <article v-for="repo in topRepos" :key="repo.full_name || repo.name" class="repo-card">
            <div class="repo-main">
              <div class="repo-title-row">
                <a :href="repo.html_url" target="_blank" rel="noreferrer" class="repo-name">{{ repo.name }}</a>
                <span v-if="repo.is_fork || repo.fork" class="fork-badge">fork</span>
              </div>
              <p>{{ repo.description || 'Описание не указано' }}</p>
              <div v-if="repo.topics?.length" class="topic-list">
                <span v-for="topic in repo.topics.slice(0, 5)" :key="topic">{{ topic }}</span>
              </div>
            </div>
            <div class="repo-meta">
              <span>{{ repo.language || 'Unknown' }}</span>
              <span>{{ repo.stars || 0 }} stars</span>
              <span>{{ repo.forks || 0 }} forks</span>
              <span>activity {{ repo.activity_score || 0 }}</span>
            </div>
          </article>
        </div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <div>
            <p class="section-label">AI analysis</p>
            <h2>Анализ проектов</h2>
          </div>
          <button class="secondary-button" type="button" :disabled="aiLoading" @click="runAIAnalysis">
            {{ aiLoading ? 'Анализ...' : 'Запустить анализ' }}
          </button>
        </div>

        <p v-if="aiError" class="message error">{{ aiError }}</p>
        <div v-if="aiResults" class="ai-list">
          <article v-for="result in aiResults" :key="result.repoName" class="ai-item">
            <h3>{{ result.repoName }}</h3>
            <p>{{ result.analysis }}</p>
            <div class="ai-meta">
              <span>{{ result.skillLevel }}</span>
              <span v-if="result.keyTechnologies?.length">{{ result.keyTechnologies.join(', ') }}</span>
            </div>
            <ul v-if="result.signals?.length">
              <li v-for="signal in result.signals" :key="signal">{{ signal }}</li>
            </ul>
          </article>
        </div>
      </section>
    </section>

    <section v-if="activeTab === 'settings' && githubData" class="settings-wrap">
      <PortfolioSettings />
    </section>

    <section v-if="!githubData && !loadingGithub" class="empty-state">
      <h2>Данные GitHub пока не загружены</h2>
      <p>Подключите GitHub и выполните синхронизацию, чтобы собрать портфолио из ваших проектов.</p>
    </section>

    <section v-if="loadingGithub" class="empty-state">
      <h2>Загружаем данные</h2>
      <p>Проверяем сохраненную синхронизацию GitHub.</p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { usePortfolioStore } from '@/stores/portfolio'
import PortfolioSettings from '@/components/PortfolioSettings.vue'
import api from '@/services/api'

const authStore = useAuthStore()
const portfolioStore = usePortfolioStore()
const router = useRouter()

const activeTab = ref('stats')
const syncing = ref(false)
const syncError = ref('')
const syncMessage = ref('')
const aiLoading = ref(false)
const aiResults = ref(null)
const aiError = ref('')
const loadingGithub = ref(false)

const githubData = computed(() => portfolioStore.githubData)
const hasGithubToken = computed(() => Boolean(authStore.user?.github_token))
const repos = computed(() => githubData.value?.repos || [])
const reposCount = computed(() => repos.value.length)
const forkedReposCount = computed(() => repos.value.filter((repo) => repo.is_fork || repo.fork).length)
const totalStars = computed(() => repos.value.reduce((sum, repo) => sum + (repo.stars || 0), 0))
const totalForks = computed(() => repos.value.reduce((sum, repo) => sum + (repo.forks || 0), 0))
const proficiency = computed(() => githubData.value?.proficiency || 'Beginner')

const topLanguages = computed(() => {
  const stats = githubData.value?.languages_stats || {}
  const total = Object.values(stats).reduce((sum, value) => sum + Number(value || 0), 0)
  if (!total) return {}
  return Object.fromEntries(Object.entries(stats).sort((a, b) => b[1] - a[1]).slice(0, 6))
})

const topRepos = computed(() => {
  return [...repos.value]
    .sort((a, b) => {
      const scoreA = (a.activity_score || 0) + (a.stars || 0) * 2 + (a.readme_excerpt ? 20 : 0)
      const scoreB = (b.activity_score || 0) + (b.stars || 0) * 2 + (b.readme_excerpt ? 20 : 0)
      return scoreB - scoreA
    })
    .slice(0, 5)
})

const apiInsights = computed(() => ({
  withReadme: repos.value.filter((repo) => repo.readme_excerpt).length,
  withTopics: repos.value.filter((repo) => repo.topics?.length).length,
  withLanguages: repos.value.filter((repo) => Object.keys(repo.languages || {}).length).length
}))

const normalizeArray = (value) => {
  if (Array.isArray(value)) return value
  try {
    return JSON.parse(value)
  } catch (_) {
    return null
  }
}

const percent = (lang) => {
  const stats = githubData.value?.languages_stats || {}
  const total = Object.values(stats).reduce((sum, value) => sum + Number(value || 0), 0)
  if (!total) return 0
  return (Number(stats[lang] || 0) / total) * 100
}

const goToPreview = () => router.push('/portfolio')

const loadGithubData = async () => {
  loadingGithub.value = true
  try {
    const response = await api.get('/github/data')
    portfolioStore.setGithubData(response.data)
  } catch (err) {
    if (err.response?.status !== 404) console.error('Ошибка загрузки GitHub данных', err)
  } finally {
    loadingGithub.value = false
  }
}

const loadSettings = async () => {
  try {
    const response = await api.get('/portfolio/settings')
    portfolioStore.loadSettings(response.data)
  } catch (err) {
    console.warn('Не удалось загрузить настройки портфолио', err)
  }
}

const loadAIAnalysis = async () => {
  try {
    const response = await api.get('/github/analyze')
    aiResults.value = normalizeArray(response.data.analyses)
  } catch (err) {
    if (err.response?.status !== 404) console.warn('Не удалось загрузить AI-анализ', err)
    aiResults.value = null
  }
}

const syncRepos = async () => {
  syncing.value = true
  syncError.value = ''
  syncMessage.value = ''
  try {
    const response = await api.post('/github/sync')
    portfolioStore.setGithubData(response.data.data)
    authStore.setUser({
      ...authStore.user,
      github_public_repos: response.data.data?.repo_stats?.total || response.data.data?.repos?.length || authStore.user?.github_public_repos
    })
    syncMessage.value = `Данные GitHub обновлены: ${response.data.data?.repos?.length || 0} репозиториев, включая ${response.data.data?.repo_stats?.forks || 0} fork.`
    await loadAIAnalysis()
  } catch (err) {
    syncError.value = err.response?.data?.message || 'Ошибка синхронизации'
  } finally {
    syncing.value = false
  }
}

const runAIAnalysis = async () => {
  aiLoading.value = true
  aiError.value = ''
  aiResults.value = null
  try {
    const response = await api.post('/github/analyze')
    aiResults.value = normalizeArray(response.data.analyses)
  } catch (err) {
    aiError.value = err.response?.data?.message || 'Ошибка при анализе'
  } finally {
    aiLoading.value = false
  }
}

const initDashboard = async () => {
  if (!authStore.user && authStore.token) await authStore.fetchUser()
  if (authStore.user) {
    await loadSettings()
    await loadGithubData()
    await loadAIAnalysis()
  }
}

onMounted(initDashboard)
</script>

<style scoped>
.dashboard {
  width: min(100%, 1180px);
  margin: 0 auto;
  padding: 42px 20px 64px;
}

.page-header,
.sync-panel,
.panel,
.empty-state {
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.76);
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding: 30px;
  margin-bottom: 18px;
}

.eyebrow,
.section-label {
  margin: 0 0 8px;
  color: #67e8f9;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h1,
h2,
h3,
p {
  margin: 0;
}

h1 {
  color: #f8fafc;
  font-size: clamp(2rem, 5vw, 3.2rem);
  line-height: 1.05;
  letter-spacing: 0;
}

h2 {
  color: #f8fafc;
  font-size: 1.25rem;
  letter-spacing: 0;
}

.lead,
.sync-panel p,
.empty-state p,
.repo-main p,
.ai-item p {
  color: #94a3b8;
  line-height: 1.55;
}

.lead {
  max-width: 720px;
  margin-top: 12px;
}

.sync-panel {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 24px;
  margin-bottom: 18px;
}

.sync-actions {
  min-width: 220px;
  display: grid;
  align-content: center;
  gap: 10px;
}

.primary-button,
.secondary-button,
.primary-link,
.tab-button {
  min-height: 42px;
  border-radius: 8px;
  padding: 0 16px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.primary-button,
.primary-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: linear-gradient(135deg, #22d3ee, #a78bfa);
  color: #020617;
  text-decoration: none;
}

.secondary-button {
  border: 1px solid rgba(103, 232, 249, 0.24);
  background: rgba(34, 211, 238, 0.08);
  color: #e2e8f0;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  font-size: 0.9rem;
}

.success {
  color: #86efac;
}

.error {
  color: #fca5a5;
}

.tabs {
  display: inline-flex;
  gap: 6px;
  padding: 4px;
  margin-bottom: 18px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.66);
}

.tab-button {
  border: 0;
  background: transparent;
  color: #94a3b8;
}

.tab-button.active {
  background: rgba(34, 211, 238, 0.12);
  color: #67e8f9;
}

.stats-layout {
  display: grid;
  gap: 18px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.metric {
  min-height: 112px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.66);
  padding: 18px;
  display: grid;
  align-content: space-between;
}

.metric span,
.coverage-grid span,
.repo-meta,
.ai-meta {
  color: #94a3b8;
  font-size: 0.88rem;
}

.metric strong {
  color: #f8fafc;
  font-size: 1.7rem;
  line-height: 1.1;
}

.repo-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.fork-badge {
  border: 1px solid rgba(167, 139, 250, 0.35);
  border-radius: 999px;
  padding: 3px 8px;
  color: #ddd6fe;
  background: rgba(167, 139, 250, 0.12);
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.8fr);
  gap: 18px;
}

.panel {
  padding: 22px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.lang-list,
.repo-list,
.ai-list {
  display: grid;
  gap: 12px;
}

.lang-meta {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
  color: #e2e8f0;
}

.lang-track {
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.16);
}

.lang-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #22d3ee, #a78bfa);
}

.coverage-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.coverage-grid div {
  min-height: 84px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 8px;
  padding: 14px;
  background: rgba(15, 23, 42, 0.52);
}

.coverage-grid strong {
  display: block;
  margin-top: 10px;
  color: #f8fafc;
  font-size: 1.45rem;
}

.repo-card,
.ai-item {
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.52);
  padding: 16px;
}

.repo-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 18px;
}

.repo-name {
  color: #67e8f9;
  text-decoration: none;
  font-weight: 800;
}

.topic-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.topic-list span,
.ai-meta span {
  border: 1px solid rgba(103, 232, 249, 0.2);
  border-radius: 999px;
  padding: 3px 8px;
  color: #c4b5fd;
  font-size: 0.78rem;
}

.repo-meta {
  min-width: 130px;
  display: grid;
  justify-items: end;
  align-content: start;
  gap: 5px;
}

.ai-item h3 {
  color: #f8fafc;
  margin-bottom: 8px;
}

.ai-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.ai-item ul {
  margin: 12px 0 0;
  padding-left: 18px;
  color: #cbd5e1;
}

.settings-wrap {
  margin-top: 8px;
}

.empty-state {
  padding: 30px;
}

.empty-state h2 {
  margin-bottom: 8px;
}

@media (max-width: 900px) {
  .page-header,
  .sync-panel,
  .panel-header {
    align-items: stretch;
    flex-direction: column;
  }

  .metric-grid,
  .content-grid {
    grid-template-columns: 1fr 1fr;
  }

  .repo-card {
    grid-template-columns: 1fr;
  }

  .repo-meta {
    justify-items: start;
  }
}

@media (max-width: 620px) {
  .dashboard {
    padding: 28px 14px 48px;
  }

  .metric-grid,
  .content-grid,
  .coverage-grid {
    grid-template-columns: 1fr;
  }

  .tabs {
    width: 100%;
  }

  .tab-button {
    flex: 1;
  }
}
</style>

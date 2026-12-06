<template>
  <article class="classic-template">
    <header class="classic-hero">
      <div class="hero-pattern"></div>
      <div class="hero-left">
        <span class="label">GitHub Portfolio</span>
        <h1>{{ displayName }}</h1>
        <p>{{ githubData.github_bio || 'Frontend-разработчик. Создаю аккуратные интерфейсы, адаптивные страницы и понятные портфолио на основе GitHub.' }}</p>
        <div class="hero-actions">
          <a v-if="githubData.github_username" :href="`https://github.com/${githubData.github_username}`" target="_blank" rel="noopener">GitHub профиль</a>
          <span>{{ reposCount }} проектов</span>
          <span>{{ totalStars }} звёзд</span>
        </div>
      </div>
      <div class="hero-photo-card">
        <div class="hero-photo">
          <img :src="avatarUrl" alt="avatar" />
        </div>
        <div class="hero-photo-caption">
          <strong>{{ githubData.main_language || 'Full stack' }}</strong>
          <span>{{ proficiency }}</span>
        </div>
      </div>
    </header>

    <section class="stats-strip">
      <div>
        <span>Репозитории</span>
        <strong>{{ reposCount }}</strong>
      </div>
      <div>
        <span>Звёзды</span>
        <strong>{{ totalStars }}</strong>
      </div>
      <div>
        <span>Форки</span>
        <strong>{{ totalForks }}</strong>
      </div>
      <div>
        <span>Основной язык</span>
        <strong>{{ githubData.main_language || '—' }}</strong>
      </div>
    </section>

    <main class="classic-grid">
      <section class="panel language-panel">
        <div class="panel-title">
          <span>01</span>
          <div>
            <h2>Технологический профиль</h2>
            <p>Распределение языков по выбранным проектам</p>
          </div>
        </div>
        <div class="main-language">
          <strong>{{ githubData.main_language || '—' }}</strong>
          <p>Уровень владения: {{ proficiency }}</p>
        </div>
        <div class="language-list">
          <div v-for="item in topLanguages" :key="item.name" class="language-row">
            <span>{{ item.name }}</span>
            <div class="bar"><i :style="{ width: `${item.percent}%` }"></i></div>
            <b>{{ item.percent.toFixed(1) }}%</b>
          </div>
        </div>
      </section>

      <section class="panel ai-panel">
        <div class="panel-title">
          <span>02</span>
          <div>
            <h2>ИИ-анализ проектов</h2>
            <p>Короткие выводы для работодателя</p>
          </div>
        </div>
        <div v-if="aiAnalysis.length" class="ai-list">
          <article v-for="item in aiAnalysis" :key="item.repoName" class="ai-card">
            <h3>{{ item.repoName }}</h3>
            <p>{{ item.analysis }}</p>
            <small>{{ item.skillLevel || 'Junior' }}</small>
          </article>
        </div>
        <p v-else class="muted">ИИ-анализ появится после обработки репозиториев.</p>
      </section>
    </main>

    <section class="panel projects-panel">
      <div class="panel-title wide">
        <span>03</span>
        <div>
          <h2>Выбранные проекты</h2>
          <p>Код, метрики и запуск опубликованной версии, если она доступна</p>
        </div>
      </div>
      <div class="projects-grid">
        <article v-for="repo in repos" :key="repo.name" class="project-card">
          <div class="project-head">
            <span>{{ repo.language || 'Project' }}</span>
            <b v-if="getRepoLaunchUrl(repo)" class="launch-status ready" :title="getRepoLaunchTitle(repo)" :data-tooltip="getRepoLaunchTitle(repo)">Live</b>
            <b v-else class="launch-status muted-status" :title="getRepoLaunchTitle(repo)" :data-tooltip="getRepoLaunchTitle(repo)">{{ getRepoLaunchUnavailableText(repo) }}</b>
          </div>
          <h3>{{ repo.name }}</h3>
          <p>{{ repo.description || 'Описание проекта не указано.' }}</p>
          <div class="project-meta">
            <span>⭐ {{ repo.stars || 0 }}</span>
            <span>⑂ {{ repo.forks || 0 }}</span>
          </div>
          <div class="project-actions">
            <a v-if="repo.html_url" :href="repo.html_url" target="_blank" rel="noopener">Код</a>
            <a
              v-if="getRepoLaunchUrl(repo)"
              :href="getRepoLaunchUrl(repo)"
              target="_blank"
              rel="noopener"
              class="launch-link"
              :title="getRepoLaunchTitle(repo)"
                :data-tooltip="getRepoLaunchTitle(repo)"
            >{{ getRepoLaunchLabel(repo) }}</a>
            <span v-else class="launch-unavailable" :title="getRepoLaunchTitle(repo)"
                :data-tooltip="getRepoLaunchTitle(repo)">{{ getRepoLaunchUnavailableText(repo) }}</span>
          </div>
        </article>
      </div>
    </section>
  </article>
</template>

<script setup>
import { API_BASE_URL } from '@/services/config'
import { computed } from 'vue'
import { getRepoLaunchLabel, getRepoLaunchTitle, getRepoLaunchUnavailableText, getRepoLaunchUrl } from '@/utils/repoLaunch'

const props = defineProps({
  githubData: { type: Object, default: () => ({}) },
  aiAnalysis: { type: Array, default: () => [] }
})

const repos = computed(() => Array.isArray(props.githubData.repos) ? props.githubData.repos : [])
const displayName = computed(() => props.githubData.display_name || props.githubData.github_profile_name || props.githubData.github_username || 'Портфолио студента')
const totalStars = computed(() => repos.value.reduce((sum, repo) => sum + Number(repo.stars || 0), 0))
const totalForks = computed(() => repos.value.reduce((sum, repo) => sum + Number(repo.forks || 0), 0))
const reposCount = computed(() => repos.value.length)
const proficiency = computed(() => props.githubData.proficiency || props.githubData.proficiency_level || 'Intermediate')

const avatarUrl = computed(() => {
  const avatar = props.githubData.portfolio_avatar_url || props.githubData.github_avatar_url
  if (!avatar) return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"%3E%3Crect width="160" height="160" rx="80" fill="%23f4eee2"/%3E%3Ccircle cx="80" cy="62" r="32" fill="%23292520"/%3E%3Cpath d="M33 145c8-36 27-57 47-57s39 21 47 57" fill="%23292520"/%3E%3C/svg%3E'
  if (avatar.startsWith('http') || avatar.startsWith('data:')) return avatar
  return `${API_BASE_URL}${avatar}`
})

const topLanguages = computed(() => {
  const stats = props.githubData.languages_stats || {}
  const total = Object.values(stats).reduce((sum, size) => sum + Number(size || 0), 0)
  if (!total) return []
  return Object.entries(stats)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 6)
    .map(([name, size]) => ({ name, percent: (Number(size || 0) / total) * 100 }))
})
</script>

<style scoped>
.classic-template {
  min-height: 100%;
  padding: 36px;
  background:
    radial-gradient(circle at 18% 8%, rgba(236, 185, 114, 0.28), transparent 26%),
    radial-gradient(circle at 90% 12%, rgba(39, 39, 42, 0.12), transparent 28%),
    #f6efe3;
  color: #25211d;
  font-family: var(--font-ui);
}

.classic-hero {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 270px;
  gap: 34px;
  align-items: stretch;
  max-width: 1160px;
  margin: 0 auto 22px;
  padding: clamp(28px, 5vw, 52px);
  border: 1px solid rgba(41, 37, 31, 0.08);
  border-radius: 38px;
  background: linear-gradient(135deg, rgba(255, 253, 248, 0.96), rgba(245, 236, 221, 0.92));
  box-shadow: 0 28px 80px rgba(74, 65, 52, 0.14);
}

.hero-pattern {
  position: absolute;
  inset: auto -80px -160px auto;
  width: 410px;
  height: 410px;
  border-radius: 50%;
  border: 1px solid rgba(41, 37, 31, 0.08);
  box-shadow: 0 0 0 70px rgba(41, 37, 31, 0.035), 0 0 0 140px rgba(41, 37, 31, 0.02);
  pointer-events: none;
}

.hero-left,
.hero-photo-card {
  position: relative;
  z-index: 1;
}

.label {
  display: inline-flex;
  margin-bottom: 18px;
  border-radius: 999px;
  padding: 9px 13px;
  background: #25211d;
  color: #fffaf2;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.classic-hero h1 {
  max-width: 780px;
  margin: 0;
  color: #25211d;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: clamp(2.8rem, 6vw, 5.7rem);
  line-height: 0.88;
  letter-spacing: -0.075em;
}

.classic-hero p {
  max-width: 680px;
  margin: 22px 0 0;
  color: #645c52;
  font-size: 1.06rem;
  line-height: 1.75;
}

.hero-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 28px;
}

.hero-actions a,
.hero-actions span,
.project-actions a,
.project-actions span,
.project-meta span {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  border-radius: 999px;
  padding: 0 13px;
  background: #ece1cf;
  color: #25211d;
  font-size: 0.82rem;
  font-weight: 850;
  text-decoration: none;
}

.hero-actions a,
.project-actions .launch-link {
  background: #25211d;
  color: #fffaf2;
}

.hero-photo-card {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 14px;
  border-radius: 30px;
  padding: 16px;
  background: #25211d;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.09);
}

.hero-photo {
  overflow: hidden;
  aspect-ratio: 1;
  border-radius: 24px;
  background: #e7dcc9;
}

.hero-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-photo-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: #fffaf2;
}

.hero-photo-caption strong,
.hero-photo-caption span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-photo-caption span {
  color: #d7c7af;
  font-size: .82rem;
}

.stats-strip,
.classic-grid,
.projects-panel {
  max-width: 1160px;
  margin: 0 auto 22px;
}

.stats-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stats-strip div,
.panel {
  border: 1px solid rgba(41, 37, 31, 0.08);
  border-radius: 30px;
  background: rgba(255, 253, 248, 0.92);
  box-shadow: 0 20px 54px rgba(74, 65, 52, 0.105);
  break-inside: avoid;
}

.stats-strip div {
  padding: 22px;
}

.stats-strip span,
.muted,
.panel-title p {
  color: #7a7166;
}

.stats-strip strong {
  display: block;
  margin-top: 10px;
  color: #25211d;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: clamp(1.45rem, 3vw, 2.25rem);
  line-height: 1;
  letter-spacing: -0.045em;
}

.classic-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 22px;
}

.panel {
  padding: 28px;
}

.panel-title {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 20px;
}

.panel-title > span {
  flex: 0 0 auto;
  border-radius: 14px;
  padding: 9px 11px;
  background: #25211d;
  color: #fffaf2;
  font-weight: 900;
}

.panel-title h2 {
  margin: 0;
  color: #25211d;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: 1.48rem;
  letter-spacing: -0.035em;
}

.panel-title p {
  margin: 5px 0 0;
  font-size: .88rem;
}

.main-language {
  margin-bottom: 18px;
  border-radius: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f2e6d3, #efe0c8);
}

.main-language strong {
  display: block;
  color: #25211d;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: 2.25rem;
  letter-spacing: -0.05em;
}

.main-language p {
  margin: 6px 0 0;
  color: #6c6258;
}

.language-list,
.ai-list,
.projects-grid {
  display: grid;
  gap: 14px;
}

.language-row {
  display: grid;
  grid-template-columns: 115px minmax(0, 1fr) 60px;
  gap: 10px;
  align-items: center;
  color: #514a43;
  font-size: .84rem;
}

.bar {
  height: 10px;
  border-radius: 999px;
  background: #e3d7c4;
  overflow: hidden;
}

.bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #25211d, #b47a38);
}

.ai-card,
.project-card {
  border: 1px solid rgba(41, 37, 31, 0.08);
  border-radius: 24px;
  padding: 20px;
  background: #f3e8d6;
}

.ai-card h3,
.project-card h3 {
  margin: 0 0 10px;
  color: #25211d;
  font-family: 'Space Grotesk', var(--font-ui);
  letter-spacing: -0.025em;
}

.ai-card p,
.project-card p {
  margin: 0;
  color: #5d554e;
  line-height: 1.65;
}

.ai-card small {
  display: inline-flex;
  margin-top: 12px;
  border-radius: 999px;
  padding: 6px 10px;
  background: #25211d;
  color: #fffaf2;
  font-weight: 900;
}

.projects-grid {
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
}

.project-card {
  position: relative;
  overflow: visible;
  display: flex;
  flex-direction: column;
  min-height: 245px;
  background: linear-gradient(180deg, #fffaf2, #f2e6d4);
}

.project-head,
.project-meta,
.project-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.project-head {
  justify-content: space-between;
  margin-bottom: 22px;
}

.project-head > span,
.launch-status {
  border-radius: 999px;
  padding: 6px 10px;
  font-size: .72rem;
  font-weight: 900;
}

.project-head > span {
  background: #25211d;
  color: #fffaf2;
}

.launch-status.ready {
  color: #166534;
  background: #dcfce7;
}

.muted-status {
  color: #8a7760;
  background: #ecdfcb;
}

.project-meta {
  margin-top: 16px;
}

.project-actions {
  margin-top: auto;
  padding-top: 20px;
}

.launch-unavailable {
  color: #8a7760 !important;
  background: #eadbc4 !important;
}

@media (max-width: 900px) {
  .classic-template {
    padding: 18px;
  }

  .classic-hero,
  .classic-grid {
    grid-template-columns: 1fr;
  }

  .hero-photo-card {
    max-width: 280px;
  }

  .stats-strip {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .stats-strip,
  .projects-grid {
    grid-template-columns: 1fr;
  }

  .language-row {
    grid-template-columns: 1fr;
  }
}
.launch-link,
.launch-unavailable,
.launch-status {
  position: relative;
}

.launch-link::after,
.launch-unavailable::after,
.launch-status::after {
  content: attr(data-tooltip);
  position: absolute;
  right: 0;
  bottom: calc(100% + 10px);
  z-index: 5000;
  width: min(280px, 76vw);
  border: 1px solid rgba(37,33,29,.14);
  border-radius: 16px;
  padding: 12px 13px;
  opacity: 0;
  pointer-events: none;
  color: #fffaf2;
  background: #25211d;
  box-shadow: 0 20px 50px rgba(37,33,29,.22);
  font-size: .74rem;
  font-weight: 700;
  line-height: 1.45;
  text-align: left;
  white-space: normal;
  transform: translateY(6px);
  transition: .18s ease;
}

.launch-link:hover::after,
.launch-unavailable:hover::after,
.launch-status:hover::after,
.launch-link:focus-visible::after,
.launch-unavailable:focus-visible::after {
  opacity: 1;
  transform: translateY(0);
}

</style>

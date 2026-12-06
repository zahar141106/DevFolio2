<template>
  <article class="modern-template">
    <header class="modern-hero">
      <div class="grid-glow"></div>
      <div class="avatar-ring">
        <img :src="avatarUrl" alt="avatar" />
      </div>
      <div class="hero-copy">
        <span class="hero-chip">AI powered portfolio</span>
        <h1>{{ displayName }}</h1>
        <p>{{ githubData.github_bio || 'Frontend-разработчик, создающий интерфейсы с аналитикой GitHub, ИИ-описанием проектов и публичными демо.' }}</p>
      </div>
      <div class="hero-metrics">
        <div><strong>{{ reposCount }}</strong><span>Repos</span></div>
        <div><strong>{{ totalStars }}</strong><span>Stars</span></div>
        <div><strong>{{ githubData.main_language || '—' }}</strong><span>Main language</span></div>
      </div>
    </header>

    <main class="dashboard-grid">
      <section class="glass-card main-skill">
        <span class="card-number">01</span>
        <h2>Основной стек</h2>
        <strong>{{ githubData.main_language || '—' }}</strong>
        <p>Уровень владения: {{ proficiency }}</p>
        <div class="progress"><i :style="{ width: mainLanguagePercent + '%' }"></i></div>
        <small>{{ mainLanguagePercent }}% кода</small>
      </section>

      <section class="glass-card languages-card">
        <span class="card-number">02</span>
        <h2>Языки</h2>
        <div v-for="item in topLanguages" :key="item.name" class="language-pill">
          <span>{{ item.name }}</span>
          <b>{{ item.percent.toFixed(1) }}%</b>
        </div>
      </section>

      <section class="glass-card ai-card-wrap">
        <span class="card-number">03</span>
        <h2>ИИ-анализ</h2>
        <div v-if="aiAnalysis.length" class="ai-grid">
          <article v-for="item in aiAnalysis" :key="item.repoName" class="ai-item">
            <h3>{{ item.repoName }}</h3>
            <p>{{ item.analysis }}</p>
            <span>{{ item.skillLevel || 'Junior' }}</span>
          </article>
        </div>
        <p v-else class="muted">Нет результатов ИИ-анализа.</p>
      </section>
    </main>

    <section class="projects-section">
      <div class="section-head">
        <span>04</span>
        <div>
          <h2>Проекты GitHub</h2>
          <p>Работодатель может открыть код и запустить опубликованную версию проекта.</p>
        </div>
      </div>
      <div class="modern-projects">
        <article v-for="repo in repos" :key="repo.name" class="modern-project">
          <header>
            <span>{{ repo.language || 'Project' }}</span>
            <b :class="getRepoLaunchUrl(repo) ? 'ready' : 'offline'" :title="getRepoLaunchTitle(repo)" :data-tooltip="getRepoLaunchTitle(repo)">
              {{ getRepoLaunchUrl(repo) ? 'Live demo' : getRepoLaunchUnavailableText(repo) }}
            </b>
          </header>
          <div>
            <h3>{{ repo.name }}</h3>
            <p>{{ repo.description || 'Описание проекта не указано.' }}</p>
          </div>
          <footer>
            <span>⭐ {{ repo.stars || 0 }}</span>
            <span>⑂ {{ repo.forks || 0 }}</span>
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
            <em v-else :title="getRepoLaunchTitle(repo)"
                :data-tooltip="getRepoLaunchTitle(repo)">{{ getRepoLaunchUnavailableText(repo) }}</em>
          </footer>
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
const mainLanguage = computed(() => props.githubData.main_language || '')

const avatarUrl = computed(() => {
  const avatar = props.githubData.portfolio_avatar_url || props.githubData.github_avatar_url
  if (!avatar) return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"%3E%3Crect width="160" height="160" rx="80" fill="%23071322"/%3E%3Ccircle cx="80" cy="62" r="32" fill="%2367e8f9"/%3E%3Cpath d="M33 145c8-36 27-57 47-57s39 21 47 57" fill="%23a78bfa"/%3E%3C/svg%3E'
  if (avatar.startsWith('http') || avatar.startsWith('data:')) return avatar
  return `${API_BASE_URL}${avatar}`
})

const mainLanguagePercent = computed(() => {
  const stats = props.githubData.languages_stats || {}
  const total = Object.values(stats).reduce((sum, size) => sum + Number(size || 0), 0)
  if (!total || !mainLanguage.value) return 0
  return ((Number(stats[mainLanguage.value] || 0) / total) * 100).toFixed(1)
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
.modern-template {
  min-height: 100%;
  padding: 36px;
  background:
    radial-gradient(circle at 10% 4%, rgba(34, 211, 238, 0.18), transparent 28%),
    radial-gradient(circle at 92% 0%, rgba(168, 85, 247, 0.2), transparent 30%),
    linear-gradient(135deg, #050816, #0b1020 46%, #090816);
  color: #e5e7eb;
  font-family: var(--font-ui);
}

.modern-hero,
.glass-card,
.projects-section {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 34px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.82), rgba(9, 13, 27, 0.9));
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.32);
  break-inside: avoid;
}

.projects-section {
  overflow: visible;
}

.modern-hero {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 32px;
  align-items: center;
  max-width: 1160px;
  margin: 0 auto 22px;
  padding: clamp(30px, 5vw, 54px);
}

.grid-glow {
  position: absolute;
  inset: 0;
  opacity: 0.38;
  background-image:
    linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
  background-size: 38px 38px;
  mask-image: radial-gradient(circle at 50% 30%, #000, transparent 70%);
}

.avatar-ring,
.hero-copy,
.hero-metrics {
  position: relative;
  z-index: 1;
}

.avatar-ring {
  width: 158px;
  height: 158px;
  border-radius: 36px;
  padding: 5px;
  background: linear-gradient(135deg, #22d3ee, #a855f7, #f472b6);
  box-shadow: 0 18px 55px rgba(34, 211, 238, 0.16);
}

.avatar-ring img {
  width: 100%;
  height: 100%;
  border-radius: 31px;
  object-fit: cover;
  border: 4px solid #050816;
}

.hero-chip,
.card-number,
.section-head > span {
  display: inline-flex;
  border: 1px solid rgba(103, 232, 249, 0.2);
  border-radius: 999px;
  padding: 7px 11px;
  background: rgba(34, 211, 238, 0.1);
  color: #67e8f9;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.modern-hero h1 {
  max-width: 820px;
  margin: 18px 0 12px;
  color: #ffffff;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: clamp(2.5rem, 6vw, 5.8rem);
  line-height: 0.88;
  letter-spacing: -0.075em;
}

.modern-hero p {
  max-width: 760px;
  margin: 0;
  color: #aeb8e8;
  line-height: 1.75;
}

.hero-metrics {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 4px;
}

.hero-metrics div {
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 22px;
  padding: 18px;
  background: rgba(255, 255, 255, 0.055);
}

.hero-metrics strong {
  display: block;
  color: #ffffff;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: 1.85rem;
  line-height: 1;
}

.hero-metrics span {
  display: block;
  margin-top: 6px;
  color: #94a3b8;
  font-size: 0.84rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 0.9fr) minmax(0, 1.2fr);
  gap: 18px;
  max-width: 1160px;
  margin: 0 auto 22px;
}

.glass-card,
.projects-section {
  padding: 26px;
}

.glass-card h2,
.projects-section h2 {
  margin: 14px 0 18px;
  color: #ffffff;
  font-family: 'Space Grotesk', var(--font-ui);
  letter-spacing: -0.035em;
}

.main-skill > strong {
  display: block;
  color: #67e8f9;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: 2.35rem;
  letter-spacing: -0.05em;
}

.main-skill p,
.muted,
.section-head p {
  color: #94a3b8;
}

.progress {
  height: 10px;
  margin-top: 16px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.11);
}

.progress i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #22d3ee, #a855f7);
}

.main-skill small {
  display: block;
  margin-top: 10px;
  color: #a5b4fc;
}

.language-pill {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  border: 1px solid rgba(255,255,255,.06);
  border-radius: 18px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.06);
}

.language-pill b {
  color: #67e8f9;
}

.ai-grid {
  display: grid;
  gap: 12px;
}

.ai-item,
.modern-project {
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 22px;
  padding: 18px;
  background: rgba(255, 255, 255, 0.055);
}

.ai-item h3,
.modern-project h3 {
  margin: 0 0 9px;
  color: #ffffff;
  font-family: 'Space Grotesk', var(--font-ui);
  letter-spacing: -0.025em;
}

.ai-item p,
.modern-project p {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.6;
}

.ai-item span {
  display: inline-flex;
  margin-top: 12px;
  border-radius: 999px;
  padding: 6px 10px;
  background: rgba(34, 211, 238, 0.14);
  color: #67e8f9;
  font-weight: 800;
}

.projects-section {
  max-width: 1160px;
  margin: 0 auto;
}

.section-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
}

.section-head h2,
.section-head p {
  margin: 0;
}

.section-head p {
  margin-top: 6px;
}

.modern-projects {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 14px;
}

.modern-project {
  position: relative;
  overflow: visible;
  min-height: 255px;
  display: flex;
  flex-direction: column;
  transition: .22s ease;
}

.modern-project:hover {
  border-color: rgba(103,232,249,.28);
  transform: translateY(-3px);
}

.modern-project header,
.modern-project footer {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.modern-project header {
  justify-content: space-between;
  margin-bottom: 24px;
}

.modern-project header span,
.modern-project header b,
.modern-project footer span,
.modern-project footer a,
.modern-project footer em {
  border-radius: 999px;
  padding: 6px 10px;
  background: rgba(34, 211, 238, 0.12);
  color: #dbeafe;
  font-size: 0.78rem;
  font-weight: 850;
  text-decoration: none;
  font-style: normal;
}

.modern-project header b.ready,
.modern-project footer a.launch-link {
  color: #04111f;
  background: linear-gradient(135deg, #67e8f9, #a78bfa);
}

.modern-project header b.offline,
.modern-project footer em {
  color: #a8b3c8;
  background: rgba(148,163,184,.12);
}

.modern-project footer {
  margin-top: auto;
  padding-top: 22px;
}

@media (max-width: 900px) {
  .modern-template {
    padding: 18px;
  }

  .modern-hero,
  .dashboard-grid,
  .hero-metrics {
    grid-template-columns: 1fr;
  }

  .avatar-ring {
    width: 132px;
    height: 132px;
  }
}
.launch-link,
.modern-project footer em,
.modern-project header b {
  position: relative;
}

.launch-link::after,
.modern-project footer em::after,
.modern-project header b::after {
  content: attr(data-tooltip);
  position: absolute;
  right: 0;
  bottom: calc(100% + 10px);
  z-index: 5000;
  width: min(300px, 76vw);
  border: 1px solid rgba(103,232,249,.22);
  border-radius: 16px;
  padding: 12px 13px;
  opacity: 0;
  pointer-events: none;
  color: #e5f8ff;
  background: linear-gradient(180deg, rgba(15,23,42,.98), rgba(8,13,25,.98));
  box-shadow: 0 20px 55px rgba(0,0,0,.35);
  font-size: .74rem;
  font-weight: 700;
  line-height: 1.45;
  text-align: left;
  white-space: normal;
  transform: translateY(6px);
  transition: .18s ease;
}

.launch-link:hover::after,
.modern-project footer em:hover::after,
.modern-project header b:hover::after,
.launch-link:focus-visible::after {
  opacity: 1;
  transform: translateY(0);
}

</style>

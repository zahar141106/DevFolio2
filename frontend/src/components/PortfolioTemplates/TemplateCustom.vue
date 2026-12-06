<template>
  <article class="custom-template" :class="[`theme-${template.theme}`, `density-${template.density}`]" :style="templateStyle">
    <div class="background-noise"></div>
    <div class="custom-frame">
      <header class="portfolio-intro">
        <div class="intro-topline">
          <div class="intro-brand">
            <span class="intro-logo"><i></i><i></i></span>
            <span>DevFolio</span>
          </div>
          <span class="intro-badge">{{ template.coverBadge }}</span>
        </div>
        <div class="intro-copy">
          <p>Portfolio / {{ new Date().getFullYear() }}</p>
          <h1>{{ displayName }}</h1>
          <span>{{ template.customHeadline }}</span>
        </div>
        <div class="intro-line"><i></i><span>{{ reposCount }} selected projects</span></div>
      </header>

      <main class="custom-layout">
        <CustomPortfolioBlock
          v-for="section in template.sections"
          :key="section.id"
          :section="section"
          :template="template"
          :github-data="data"
          :repos="repos"
          :ai-items="aiItems"
          :top-languages="topLanguages"
          :display-name="displayName"
          :avatar-url="avatarUrl"
          :total-stars="totalStars"
          :total-forks="totalForks"
          :proficiency="proficiency"
        />
      </main>

      <footer class="portfolio-footer">
        <span>Designed with DevFolio Builder</span>
        <span>{{ displayName }} · {{ new Date().getFullYear() }}</span>
      </footer>
    </div>
  </article>
</template>

<script setup>
import { API_BASE_URL } from '@/services/config'
import { computed } from 'vue'
import CustomPortfolioBlock from '@/components/PortfolioTemplates/CustomPortfolioBlock.vue'
import { loadCustomTemplate, normalizeTemplate } from '@/services/customTemplateStorage'

const props = defineProps({
  githubData: { type: Object, default: () => ({}) },
  aiAnalysis: { type: Array, default: () => [] },
  layout: { type: Object, default: null }
})

const template = computed(() => normalizeTemplate(props.layout || loadCustomTemplate()))
const data = computed(() => props.githubData || {})
const repos = computed(() => Array.isArray(data.value.repos) ? data.value.repos : [])
const aiItems = computed(() => Array.isArray(props.aiAnalysis) ? props.aiAnalysis : [])

const fontMap = {
  manrope: "'Manrope', 'Inter', sans-serif",
  space: "'Space Grotesk', 'Manrope', sans-serif",
  inter: "'Inter', 'Manrope', sans-serif",
  serif: "'Cormorant Garamond', Georgia, serif"
}

const pageBackground = computed(() => {
  if (template.value.pageBackgroundType === 'solid') return template.value.pageBackgroundColor
  if (template.value.pageBackgroundType === 'image' && template.value.backgroundImage) {
    const opacity = Number(template.value.backgroundOverlay || 0) / 100
    return `linear-gradient(rgba(4,5,10,${opacity}), rgba(4,5,10,${opacity})), url("${template.value.backgroundImage}") center / cover fixed`
  }
  return `linear-gradient(${template.value.pageGradientAngle}deg, ${template.value.pageGradientStart}, ${template.value.pageGradientEnd})`
})

const templateStyle = computed(() => ({
  '--portfolio-accent': template.value.accentColor,
  '--portfolio-surface': template.value.surfaceColor,
  '--portfolio-text': template.value.textColor,
  '--portfolio-muted': template.value.mutedColor,
  '--portfolio-radius': `${template.value.cornerRadius}px`,
  '--portfolio-gap': `${template.value.sectionGap}px`,
  '--portfolio-font': fontMap[template.value.fontFamily] || fontMap.manrope,
  '--portfolio-display-font': template.value.fontFamily === 'serif' ? fontMap.serif : fontMap.space,
  '--portfolio-width': `${template.value.canvasWidth}px`,
  background: pageBackground.value
}))

const avatarUrl = computed(() => {
  const avatar = data.value.portfolio_avatar_url || data.value.github_avatar_url
  if (!avatar) {
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"%3E%3Cdefs%3E%3ClinearGradient id="g" x1="0" x2="1"%3E%3Cstop stop-color="%237c5cff"/%3E%3Cstop offset="1" stop-color="%232d8cff"/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="600" height="600" rx="120" fill="%23111620"/%3E%3Ccircle cx="300" cy="235" r="105" fill="url(%23g)"/%3E%3Cpath d="M110 550c20-120 95-185 190-185s170 65 190 185" fill="url(%23g)"/%3E%3C/svg%3E'
  }
  if (avatar.startsWith('http') || avatar.startsWith('data:')) return avatar
  return `${API_BASE_URL}${avatar}`
})

const displayName = computed(() => data.value.display_name || data.value.github_profile_name || data.value.github_username || 'Моё портфолио')
const totalStars = computed(() => repos.value.reduce((sum, repo) => sum + Number(repo.stars || 0), 0))
const totalForks = computed(() => repos.value.reduce((sum, repo) => sum + Number(repo.forks || 0), 0))
const reposCount = computed(() => repos.value.length)
const proficiency = computed(() => data.value.proficiency || data.value.proficiency_level || 'Intermediate')

const topLanguages = computed(() => {
  const stats = data.value.languages_stats || {}
  const total = Object.values(stats).reduce((sum, size) => sum + Number(size || 0), 0)
  if (!total) return []
  return Object.entries(stats)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 7)
    .map(([name, size]) => ({ name, percent: (Number(size || 0) / total) * 100 }))
})
</script>

<style scoped>
.custom-template {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  padding: clamp(22px, 5vw, 70px);
  color: var(--portfolio-text);
  font-family: var(--portfolio-font);
  text-align: left;
  isolation: isolate;
}

.background-noise {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: .22;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.13'/%3E%3C/svg%3E");
  mix-blend-mode: soft-light;
}

.custom-template::before,
.custom-template::after {
  content: '';
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  filter: blur(90px);
  pointer-events: none;
}
.custom-template::before { width: 460px; height: 460px; top: -240px; right: -120px; background: color-mix(in srgb, var(--portfolio-accent) 36%, transparent); }
.custom-template::after { width: 340px; height: 340px; left: -190px; bottom: 10%; background: rgba(45,140,255,.12); }

.custom-frame { width: min(100%, var(--portfolio-width)); margin: 0 auto; }

.portfolio-intro {
  position: relative;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-bottom: var(--portfolio-gap);
  border: 1px solid color-mix(in srgb, var(--portfolio-text) 12%, transparent);
  border-radius: calc(var(--portfolio-radius) + 8px);
  padding: clamp(26px, 5vw, 58px);
  overflow: hidden;
  background:
    radial-gradient(circle at 82% 22%, color-mix(in srgb, var(--portfolio-accent) 45%, transparent), transparent 28%),
    linear-gradient(125deg, color-mix(in srgb, var(--portfolio-surface) 94%, transparent), color-mix(in srgb, var(--portfolio-accent) 12%, var(--portfolio-surface)));
  box-shadow: 0 26px 80px rgba(0,0,0,.24);
}

.portfolio-intro::before { content: ''; position: absolute; width: 330px; height: 330px; top: -150px; right: -70px; border: 1px solid color-mix(in srgb, var(--portfolio-text) 12%, transparent); border-radius: 50%; box-shadow: 0 0 0 55px color-mix(in srgb, var(--portfolio-text) 3%, transparent), 0 0 0 110px color-mix(in srgb, var(--portfolio-text) 2%, transparent); }
.intro-topline,
.intro-line,
.intro-brand { position: relative; z-index: 1; display: flex; align-items: center; }
.intro-topline { justify-content: space-between; gap: 20px; }
.intro-brand { gap: 9px; color: var(--portfolio-text); font-size: .82rem; font-weight: 800; }
.intro-logo { position: relative; width: 29px; height: 29px; border-radius: 9px; background: var(--portfolio-accent); box-shadow: 0 8px 20px color-mix(in srgb, var(--portfolio-accent) 30%, transparent); }
.intro-logo i { position: absolute; width: 10px; height: 8px; border: 1.4px solid #fff; border-radius: 2px; }
.intro-logo i:first-child { top: 7px; left: 6px; }
.intro-logo i:last-child { right: 5px; bottom: 6px; }
.intro-badge { border: 1px solid color-mix(in srgb, var(--portfolio-text) 14%, transparent); border-radius: 999px; padding: 7px 11px; color: var(--portfolio-muted); font-size: .68rem; letter-spacing: .12em; }
.intro-copy { position: relative; z-index: 1; max-width: 900px; margin: 65px 0 50px; }
.intro-copy p { margin: 0 0 14px; color: var(--portfolio-accent); font-size: .73rem; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }
.intro-copy h1 { margin: 0; color: var(--portfolio-text); font-family: var(--portfolio-display-font); font-size: clamp(3.2rem, 9vw, 8.3rem); line-height: .82; letter-spacing: -.075em; }
.intro-copy > span { display: block; max-width: 700px; margin-top: 28px; color: var(--portfolio-muted); font-size: clamp(1rem,2vw,1.35rem); line-height: 1.6; }
.intro-line { gap: 12px; color: var(--portfolio-muted); font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; }
.intro-line i { flex: 1; height: 1px; background: color-mix(in srgb, var(--portfolio-text) 13%, transparent); }

.custom-layout { display: grid; grid-template-columns: repeat(12,minmax(0,1fr)); gap: var(--portfolio-gap); align-items: start; }

.portfolio-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: var(--portfolio-gap); border-top: 1px solid color-mix(in srgb, var(--portfolio-text) 10%, transparent); padding: 22px 4px 0; color: var(--portfolio-muted); font-size: .72rem; }

.theme-minimal { --portfolio-surface: #ffffff !important; --portfolio-text: #151621 !important; --portfolio-muted: #676b7b !important; color-scheme: light; }
.theme-minimal .portfolio-intro { background: #fff; box-shadow: 0 18px 55px rgba(20,20,35,.09); }
.theme-minimal .background-noise { opacity: .08; }
.theme-paper { --portfolio-surface: #f3efe6 !important; --portfolio-text: #29251f !important; --portfolio-muted: #746c62 !important; color-scheme: light; }
.theme-paper .portfolio-intro { background: linear-gradient(135deg,#f8f4ec,#e9dfcf); }
.theme-aurora .portfolio-intro { background: radial-gradient(circle at 80% 20%, rgba(78,210,255,.28), transparent 28%), radial-gradient(circle at 55% 70%, color-mix(in srgb,var(--portfolio-accent) 32%,transparent), transparent 36%), color-mix(in srgb,var(--portfolio-surface) 94%,transparent); }
.density-compact { --portfolio-gap: calc(var(--portfolio-gap) * .72); }
.density-compact :deep(.portfolio-block) { --section-padding: calc(var(--section-padding) * .72); }

@media (max-width: 900px) {
  .custom-template { padding: 22px; }
  .portfolio-intro { min-height: 300px; }
  .intro-copy { margin: 50px 0 38px; }
  .intro-copy h1 { font-size: clamp(3rem,13vw,6rem); }
}

@media (max-width: 620px) {
  .custom-template { padding: 12px; }
  .portfolio-intro { min-height: 270px; padding: 22px; }
  .intro-topline { align-items: flex-start; }
  .intro-badge { max-width: 150px; text-align: right; }
  .intro-copy { margin: 44px 0 30px; }
  .intro-copy h1 { font-size: clamp(2.8rem,18vw,4.5rem); }
  .portfolio-footer { align-items: flex-start; flex-direction: column; }
}

@media print {
  .custom-template { padding: 18px; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .portfolio-intro, :deep(.portfolio-block) { box-shadow: none !important; }
}
</style>

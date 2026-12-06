<template>
  <section
    v-if="section.visible !== false"
    class="portfolio-block"
    :id="sectionAnchor"
    :class="[
      `block-${section.type}`,
      `background-${section.background}`,
      `align-${section.align}`,
      `animation-${section.animation}`,
      {
        'hide-desktop': section.hideDesktop,
        'hide-tablet': section.hideTablet,
        'hide-mobile': section.hideMobile,
        'is-columns': section.type === 'columns'
      }
    ]"
    :style="blockStyle"
  >
    <template v-if="section.type === 'columns'">
      <div class="nested-columns">
        <div
          v-for="column in section.columns || []"
          :key="column.id"
          class="nested-column"
          :style="{ '--column-span': column.span || 6 }"
        >
          <CustomPortfolioBlock
            v-for="child in column.blocks || []"
            :key="child.id"
            :section="child"
            :template="template"
            :github-data="githubData"
            :repos="repos"
            :ai-items="aiItems"
            :top-languages="topLanguages"
            :display-name="displayName"
            :avatar-url="avatarUrl"
            :total-stars="totalStars"
            :total-forks="totalForks"
            :proficiency="proficiency"
          />
        </div>
      </div>
    </template>

    <template v-else-if="section.type === 'hero'">
      <div class="profile-hero">
        <div class="profile-hero-copy">
          <span class="block-eyebrow">{{ section.content?.eyebrow || 'Frontend developer' }}</span>
          <h2>{{ section.content?.headline || template.customHeadline }}</h2>
          <p>{{ section.content?.description || githubData.github_bio }}</p>
          <div class="hero-buttons">
            <a v-if="section.content?.buttonLabel" :href="section.content.buttonUrl || '#projects'" class="primary-link">
              {{ section.content.buttonLabel }}
              <AppIcon name="arrowRight" :size="17" />
            </a>
            <a v-if="section.content?.secondaryButtonLabel" :href="section.content.secondaryButtonUrl || '#contacts'" class="secondary-link">
              {{ section.content.secondaryButtonLabel }}
            </a>
          </div>
          <div class="profile-meta">
            <span v-if="githubData.github_username"><AppIcon name="github" :size="15" /> @{{ githubData.github_username }}</span>
            <span v-if="githubData.github_location">{{ githubData.github_location }}</span>
            <span>{{ repos.length }} проектов</span>
          </div>
        </div>
        <div class="profile-visual">
          <div class="avatar-halo"></div>
          <img :src="avatarUrl" :alt="displayName" />
          <span class="availability"><i></i> Открыт к предложениям</span>
        </div>
      </div>
    </template>

    <template v-else-if="section.type === 'about'">
      <BlockHeading :section="section" eyebrow="Профиль" />
      <p class="about-copy">{{ section.content?.text || githubData.github_bio || 'Расскажите о себе, специализации и подходе к работе.' }}</p>
      <div class="about-facts">
        <span v-if="githubData.github_company">{{ githubData.github_company }}</span>
        <span v-if="githubData.github_location">{{ githubData.github_location }}</span>
        <span>{{ proficiency }}</span>
      </div>
    </template>

    <template v-else-if="section.type === 'summary'">
      <BlockHeading :section="section" eyebrow="GitHub activity" />
      <div class="stats-grid">
        <article><strong>{{ repos.length }}</strong><span>репозиториев</span></article>
        <article><strong>{{ totalStars }}</strong><span>звёзд</span></article>
        <article><strong>{{ totalForks }}</strong><span>форков</span></article>
        <article><strong>{{ githubData.main_language || topLanguages[0]?.name || '—' }}</strong><span>основной язык</span></article>
      </div>
      <div class="level-line"><span>Уровень</span><strong>{{ proficiency }}</strong></div>
    </template>

    <template v-else-if="section.type === 'languages'">
      <BlockHeading :section="section" eyebrow="Technology split" />
      <div v-if="topLanguages.length" class="language-list">
        <div v-for="item in topLanguages" :key="item.name" class="language-row">
          <div><strong>{{ item.name }}</strong><span>{{ item.percent.toFixed(1) }}%</span></div>
          <div class="language-track"><i :style="{ width: `${item.percent}%` }"></i></div>
        </div>
      </div>
      <EmptyState v-else text="Статистика языков появится после синхронизации GitHub." />
    </template>

    <template v-else-if="section.type === 'projects'">
      <BlockHeading :section="section" eyebrow="Selected work" />
      <div v-if="repos.length" class="projects-grid">
        <article v-for="(repo, index) in repos" :key="repo.name" class="project-card">
          <div class="project-index">{{ String(index + 1).padStart(2, '0') }}</div>
          <div class="project-card-head">
            <span>{{ repo.language || 'Project' }}</span>
            <div class="project-card-links">
              <a v-if="repo.html_url" :href="repo.html_url" target="_blank" rel="noopener" aria-label="Открыть GitHub">
                <AppIcon name="external" :size="16" />
              </a>
              <a
                v-if="getRepoLaunchUrl(repo)"
                :href="getRepoLaunchUrl(repo)"
                target="_blank"
                rel="noopener"
                class="repo-launch-button"
                :title="getRepoLaunchTitle(repo)"
                :data-tooltip="getRepoLaunchTitle(repo)"
              >
                <AppIcon name="play" :size="14" />
                {{ getRepoLaunchLabel(repo) }}
              </a>
              <span v-else class="repo-launch-unavailable" :title="getRepoLaunchTitle(repo)"
                :data-tooltip="getRepoLaunchTitle(repo)">{{ getRepoLaunchUnavailableText(repo) }}</span>
            </div>
          </div>
          <h3>{{ repo.name }}</h3>
          <p>{{ repo.description || 'Описание проекта не указано.' }}</p>
          <div v-if="getRepoAiItem(repo)?.analysis" class="project-ai-note">
            <span><AppIcon name="spark" :size="13" /> ИИ-анализ</span>
            <p>{{ getRepoAiItem(repo).analysis }}</p>
          </div>
          <footer>
            <span>★ {{ repo.stars || 0 }}</span>
            <span>⑂ {{ repo.forks || 0 }}</span>
          </footer>
        </article>
      </div>
      <EmptyState v-else text="Выберите репозитории, чтобы показать проекты в портфолио." />
    </template>

    <template v-else-if="section.type === 'featuredProject'">
      <BlockHeading :section="section" eyebrow="Featured case" />
      <div class="featured-project">
        <div class="featured-copy">
          <span>{{ featuredRepo?.language || 'Case study' }}</span>
          <h3>{{ section.content?.projectName || featuredRepo?.name || 'Главный проект' }}</h3>
          <p>{{ section.content?.description || featuredRepo?.description || 'Расскажите о задаче, решении и результате проекта.' }}</p>
          <div class="featured-actions">
            <a v-if="featuredLink" :href="featuredLink" target="_blank" rel="noopener" class="primary-link">
              {{ section.content?.buttonLabel || (featuredLaunchUrl ? getRepoLaunchLabel(featuredRepo) : 'Открыть код') }}
              <AppIcon name="external" :size="17" />
            </a>
            <span v-if="featuredRepo && !featuredLaunchUrl" class="repo-launch-unavailable wide" :title="getRepoLaunchTitle(featuredRepo)"
              :data-tooltip="getRepoLaunchTitle(featuredRepo)">{{ getRepoLaunchUnavailableText(featuredRepo) }}</span>
          </div>
        </div>
        <div class="featured-image" :style="featuredImageStyle">
          <div v-if="!featuredImage" class="image-placeholder"><AppIcon name="image" :size="36" /><span>Добавьте изображение проекта</span></div>
        </div>
      </div>
    </template>

    <template v-else-if="section.type === 'ai'">
      <BlockHeading :section="section" eyebrow="AI insights" />
      <div v-if="aiItems.length" class="ai-grid">
        <article v-for="item in aiItems" :key="item.repoName" class="ai-card">
          <header><h3>{{ item.repoName }}</h3><span>{{ item.skillLevel || 'Junior' }}</span></header>
          <p>{{ item.analysis || 'Описание проекта сформировано ИИ.' }}</p>
          <div><span v-for="tech in item.keyTechnologies || []" :key="tech">{{ tech }}</span></div>
        </article>
      </div>
      <EmptyState v-else text="Запустите ИИ-анализ, чтобы добавить рекомендации и оценку проектов." />
    </template>

    <template v-else-if="section.type === 'skills'">
      <BlockHeading :section="section" eyebrow="Capabilities" />
      <div class="skill-cloud">
        <span v-for="skill in section.content?.items || []" :key="skill">{{ skill }}</span>
      </div>
    </template>

    <template v-else-if="section.type === 'experience'">
      <BlockHeading :section="section" eyebrow="Experience" />
      <div class="timeline">
        <article v-for="item in section.content?.items || []" :key="`${item.role}-${item.period}`">
          <i></i>
          <div class="timeline-head"><div><h3>{{ item.role }}</h3><span>{{ item.company }}</span></div><time>{{ item.period }}</time></div>
          <p>{{ item.description }}</p>
        </article>
      </div>
    </template>

    <template v-else-if="section.type === 'education'">
      <BlockHeading :section="section" eyebrow="Education" />
      <div class="timeline">
        <article v-for="item in section.content?.items || []" :key="`${item.title}-${item.period}`">
          <i></i>
          <div class="timeline-head"><div><h3>{{ item.title }}</h3><span>{{ item.place }}</span></div><time>{{ item.period }}</time></div>
          <p>{{ item.description }}</p>
        </article>
      </div>
    </template>

    <template v-else-if="section.type === 'contacts'">
      <BlockHeading :section="section" eyebrow="Let’s work together" />
      <div class="contact-layout">
        <p>{{ section.content?.text || template.customNote }}</p>
        <div class="contact-actions">
          <a v-if="contactEmail" :href="`mailto:${contactEmail}`" class="primary-link"><AppIcon name="mail" :size="17" /> {{ section.content?.buttonLabel || 'Написать мне' }}</a>
          <a v-if="githubData.github_username" :href="`https://github.com/${githubData.github_username}`" target="_blank" rel="noopener" class="secondary-link"><AppIcon name="github" :size="17" /> GitHub</a>
        </div>
      </div>
    </template>

    <template v-else-if="section.type === 'socials'">
      <BlockHeading :section="section" eyebrow="Online" />
      <div class="social-links">
        <a v-if="socialUrl('github')" :href="socialUrl('github')" target="_blank" rel="noopener"><AppIcon name="github" /> GitHub <AppIcon name="external" :size="15" /></a>
        <a v-if="socialUrl('telegram')" :href="socialUrl('telegram')" target="_blank" rel="noopener"><AppIcon name="link" /> Telegram <AppIcon name="external" :size="15" /></a>
        <a v-if="socialUrl('linkedin')" :href="socialUrl('linkedin')" target="_blank" rel="noopener"><AppIcon name="link" /> LinkedIn <AppIcon name="external" :size="15" /></a>
        <a v-if="socialUrl('website')" :href="socialUrl('website')" target="_blank" rel="noopener"><AppIcon name="external" /> Website <AppIcon name="external" :size="15" /></a>
      </div>
    </template>

    <template v-else-if="section.type === 'text'">
      <BlockHeading :section="section" eyebrow="Text block" :title="section.content?.heading || section.title" />
      <p class="text-block-copy">{{ section.content?.text }}</p>
    </template>

    <template v-else-if="section.type === 'image'">
      <figure class="image-block">
        <div :style="imageBlockStyle">
          <div v-if="!section.content?.imageUrl" class="image-placeholder"><AppIcon name="image" :size="36" /><span>Добавьте изображение</span></div>
        </div>
        <figcaption v-if="section.content?.caption">{{ section.content.caption }}</figcaption>
      </figure>
    </template>

    <template v-else-if="section.type === 'quote'">
      <blockquote>
        <AppIcon name="quote" :size="30" />
        <p>{{ section.content?.text }}</p>
        <cite>{{ section.content?.author }}</cite>
      </blockquote>
    </template>

    <template v-else-if="section.type === 'divider'">
      <div class="divider-line" :style="{ height: `${section.content?.thickness || 1}px` }"></div>
    </template>

    <template v-else-if="section.type === 'spacer'">
      <div class="spacer-block" :style="{ height: `${section.content?.height || 72}px` }"></div>
    </template>
  </section>
</template>

<script setup>
import { computed, defineComponent, h } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { getRepoLaunchLabel, getRepoLaunchTitle, getRepoLaunchUnavailableText, getRepoLaunchUrl } from '@/utils/repoLaunch'

defineOptions({ name: 'CustomPortfolioBlock' })

const BlockHeading = defineComponent({
  props: {
    section: { type: Object, required: true },
    eyebrow: { type: String, default: 'Portfolio' },
    title: { type: String, default: '' }
  },
  setup(props) {
    return () => props.section.showTitle === false ? null : h('header', { class: 'block-heading' }, [
      h('span', props.eyebrow),
      h('h2', props.title || props.section.title)
    ])
  }
})

const EmptyState = defineComponent({
  props: { text: { type: String, required: true } },
  setup(props) {
    return () => h('div', { class: 'empty-state' }, [h(AppIcon, { name: 'spark', size: 22 }), h('span', props.text)])
  }
})

const props = defineProps({
  section: { type: Object, required: true },
  template: { type: Object, required: true },
  githubData: { type: Object, default: () => ({}) },
  repos: { type: Array, default: () => [] },
  aiItems: { type: Array, default: () => [] },
  topLanguages: { type: Array, default: () => [] },
  displayName: { type: String, default: '' },
  avatarUrl: { type: String, default: '' },
  totalStars: { type: Number, default: 0 },
  totalForks: { type: Number, default: 0 },
  proficiency: { type: String, default: 'Intermediate' }
})

const sectionAnchor = computed(() => {
  if (props.section.type === 'projects') return 'projects'
  if (props.section.type === 'contacts') return 'contacts'
  return undefined
})

const blockStyle = computed(() => ({
  '--span-desktop': props.section.span || 12,
  '--span-tablet': props.section.tabletSpan || 12,
  '--span-mobile': props.section.mobileSpan || 12,
  '--section-radius': `${props.section.radius ?? props.template.cornerRadius}px`,
  '--section-padding': `${props.section.padding ?? 28}px`,
  '--section-margin-top': `${props.section.marginTop || 0}px`,
  '--section-margin-bottom': `${props.section.marginBottom || 0}px`,
  '--section-custom-bg': props.section.customBackground || props.template.surfaceColor,
  '--section-text': props.section.textColor || 'inherit',
  '--section-border': props.section.borderColor || 'transparent'
}))

const featuredRepo = computed(() => props.repos[0] || null)
const featuredImage = computed(() => props.section.content?.imageUrl || '')
const featuredImageStyle = computed(() => featuredImage.value ? { backgroundImage: `url("${featuredImage.value}")` } : {})
const featuredLaunchUrl = computed(() => featuredRepo.value ? getRepoLaunchUrl(featuredRepo.value) : '')
const featuredLink = computed(() => props.section.content?.buttonUrl || featuredLaunchUrl.value || featuredRepo.value?.html_url || '')
const imageBlockStyle = computed(() => props.section.content?.imageUrl ? { backgroundImage: `url("${props.section.content.imageUrl}")` } : {})
const contactEmail = computed(() => props.section.content?.email || props.githubData.email || '')

const normalizeRepoKey = (value) => String(value || '').trim().toLowerCase()

const aiByRepo = computed(() => {
  const map = new Map()
  for (const item of props.aiItems || []) {
    const names = [item.repoName, item.repo_name, item.name, item.fullName, item.full_name].filter(Boolean)
    for (const name of names) {
      const normalized = normalizeRepoKey(name)
      map.set(normalized, item)
      map.set(normalizeRepoKey(String(name).split('/').pop()), item)
    }
  }
  return map
})

const getRepoAiItem = (repo = {}) => (
  aiByRepo.value.get(normalizeRepoKey(repo.full_name))
  || aiByRepo.value.get(normalizeRepoKey(repo.name))
  || null
)

const socialUrl = (key) => {
  if (key === 'github') return props.section.content?.github || (props.githubData.github_username ? `https://github.com/${props.githubData.github_username}` : '')
  return props.section.content?.[key] || ''
}
</script>

<style scoped>
.portfolio-block {
  grid-column: span var(--span-desktop);
  min-width: 0;
  margin-top: var(--section-margin-top);
  margin-bottom: var(--section-margin-bottom);
  border: 1px solid color-mix(in srgb, var(--portfolio-accent) 18%, rgba(255,255,255,.08));
  border-radius: var(--section-radius);
  padding: var(--section-padding);
  color: var(--section-text);
  background: color-mix(in srgb, var(--portfolio-surface) 92%, transparent);
  box-shadow: 0 18px 55px rgba(0,0,0,.16);
  break-inside: avoid;
  page-break-inside: avoid;
}

.portfolio-block.background-transparent { border-color: transparent; background: transparent; box-shadow: none; }
.portfolio-block.background-soft { background: color-mix(in srgb, var(--portfolio-accent) 11%, var(--portfolio-surface)); }
.portfolio-block.background-accent { color: #fff; background: linear-gradient(135deg, var(--portfolio-accent), color-mix(in srgb, var(--portfolio-accent) 48%, #080912)); }
.portfolio-block.background-outline { border: 1.5px solid var(--portfolio-accent); background: transparent; box-shadow: none; }
.portfolio-block.background-custom { background: var(--section-custom-bg); }
.portfolio-block[style*="--section-border: #"] { border-color: var(--section-border); }
.portfolio-block.align-center { text-align: center; }
.portfolio-block.align-right { text-align: right; }
.portfolio-block.is-columns { border: 0; padding: 0; background: transparent; box-shadow: none; }
.portfolio-block.block-divider,
.portfolio-block.block-spacer { border: 0; padding: 0; background: transparent; box-shadow: none; }

.block-heading { margin-bottom: 22px; }
.block-heading span,
.block-eyebrow { display: block; margin-bottom: 8px; color: var(--portfolio-accent); font-size: .72rem; font-weight: 850; letter-spacing: .14em; text-transform: uppercase; }
.background-accent .block-heading span,
.background-accent .block-eyebrow { color: rgba(255,255,255,.7); }
.block-heading h2 { margin: 0; color: inherit; font-family: var(--portfolio-display-font); font-size: clamp(1.45rem, 3vw, 2.15rem); line-height: 1.08; letter-spacing: -.035em; }

.nested-columns { display: grid; grid-template-columns: repeat(12,minmax(0,1fr)); gap: var(--portfolio-gap); }
.nested-column { grid-column: span var(--column-span); display: grid; grid-template-columns: repeat(12,minmax(0,1fr)); gap: var(--portfolio-gap); align-content: start; }
.nested-column > .portfolio-block { grid-column: 1 / -1; }

.profile-hero { min-height: 390px; display: grid; grid-template-columns: minmax(0,1.2fr) minmax(260px,.8fr); align-items: center; gap: clamp(34px,6vw,90px); }
.profile-hero-copy h2 { max-width: 760px; margin: 0; color: inherit; font-family: var(--portfolio-display-font); font-size: clamp(2.4rem,6vw,5.6rem); line-height: .96; letter-spacing: -.058em; }
.profile-hero-copy > p { max-width: 650px; margin: 24px 0 0; color: var(--portfolio-muted); font-size: 1.04rem; line-height: 1.75; }
.hero-buttons { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
.primary-link,
.secondary-link { min-height: 46px; display: inline-flex; align-items: center; justify-content: center; gap: 9px; border-radius: 999px; padding: 0 20px; text-decoration: none; font-size: .9rem; font-weight: 750; transition: .2s ease; }
.primary-link { color: #fff; background: var(--portfolio-accent); box-shadow: 0 12px 30px color-mix(in srgb, var(--portfolio-accent) 32%, transparent); }
.primary-link:hover { transform: translateY(-2px); }
.secondary-link { border: 1px solid color-mix(in srgb, var(--portfolio-text) 16%, transparent); color: inherit; background: rgba(255,255,255,.035); }
.profile-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
.profile-meta span { display: inline-flex; align-items: center; gap: 6px; border: 1px solid color-mix(in srgb, var(--portfolio-text) 12%, transparent); border-radius: 999px; padding: 7px 10px; color: var(--portfolio-muted); font-size: .76rem; }
.profile-visual { position: relative; display: grid; place-items: center; }
.profile-visual img { position: relative; z-index: 2; width: min(100%,310px); aspect-ratio: 1; border: 8px solid color-mix(in srgb, var(--portfolio-accent) 22%, transparent); border-radius: 38% 62% 58% 42% / 44% 42% 58% 56%; object-fit: cover; background: #11131b; box-shadow: 0 28px 70px rgba(0,0,0,.32); }
.avatar-halo { position: absolute; width: 78%; aspect-ratio: 1; border: 1px solid color-mix(in srgb, var(--portfolio-accent) 55%, transparent); border-radius: 50%; box-shadow: 0 0 70px color-mix(in srgb, var(--portfolio-accent) 35%, transparent); }
.availability { position: relative; z-index: 3; display: inline-flex; align-items: center; gap: 7px; margin-top: -20px; border: 1px solid color-mix(in srgb, var(--portfolio-text) 13%, transparent); border-radius: 999px; padding: 9px 13px; color: var(--portfolio-text); background: color-mix(in srgb, var(--portfolio-surface) 92%, transparent); font-size: .72rem; box-shadow: 0 12px 30px rgba(0,0,0,.22); }
.availability i { width: 7px; height: 7px; border-radius: 50%; background: #46dc86; box-shadow: 0 0 9px #46dc86; }

.about-copy,
.text-block-copy { margin: 0; color: var(--portfolio-muted); font-size: clamp(1rem,2vw,1.18rem); line-height: 1.85; }
.about-facts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
.about-facts span { border-radius: 999px; padding: 7px 11px; color: var(--portfolio-text); background: color-mix(in srgb, var(--portfolio-accent) 10%, transparent); font-size: .76rem; }

.stats-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 10px; }
.stats-grid article { border: 1px solid color-mix(in srgb, var(--portfolio-text) 8%, transparent); border-radius: calc(var(--section-radius) * .55); padding: 17px; background: rgba(255,255,255,.035); }
.stats-grid strong { display: block; color: var(--portfolio-accent); font-family: var(--portfolio-display-font); font-size: clamp(1.6rem,4vw,2.4rem); line-height: 1; }
.background-accent .stats-grid strong { color: #fff; }
.stats-grid span { display: block; margin-top: 7px; color: var(--portfolio-muted); font-size: .72rem; }
.level-line { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 12px; border-radius: 13px; padding: 13px 15px; background: color-mix(in srgb, var(--portfolio-accent) 10%, transparent); }
.level-line span { color: var(--portfolio-muted); font-size: .76rem; }
.level-line strong { font-size: .82rem; }

.language-list { display: grid; gap: 14px; }
.language-row > div:first-child { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 7px; }
.language-row strong { font-size: .82rem; }
.language-row span { color: var(--portfolio-muted); font-size: .72rem; }
.language-track { height: 8px; border-radius: 999px; overflow: hidden; background: color-mix(in srgb, var(--portfolio-text) 9%, transparent); }
.language-track i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--portfolio-accent), color-mix(in srgb, var(--portfolio-accent) 52%, #55d8ff)); }

.projects-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px; }
.project-card { position: relative; min-height: 230px; display: flex; flex-direction: column; border: 1px solid color-mix(in srgb, var(--portfolio-text) 9%, transparent); border-radius: calc(var(--section-radius) * .7); padding: 20px; overflow: visible; background: rgba(255,255,255,.03); transition: .22s ease; isolation: isolate; }
.project-card:hover { border-color: color-mix(in srgb, var(--portfolio-accent) 48%, transparent); transform: translateY(-3px); }
.project-index { position: absolute; right: 12px; bottom: -10px; color: color-mix(in srgb, var(--portfolio-text) 5%, transparent); font-family: var(--portfolio-display-font); font-size: 6rem; font-weight: 800; line-height: 1; }
.project-card-head { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; }
.project-card-head > span { border-radius: 999px; padding: 5px 9px; color: var(--portfolio-accent); background: color-mix(in srgb, var(--portfolio-accent) 10%, transparent); font-size: .68rem; font-weight: 750; }
.project-card-head a { color: var(--portfolio-muted); }

.project-card-links { position: relative; z-index: 1; display: flex; align-items: center; justify-content: flex-end; gap: 7px; flex-wrap: wrap; }
.project-card-links > a:not(.repo-launch-button) { width: 32px; height: 32px; display: grid; place-items: center; border: 1px solid color-mix(in srgb, var(--portfolio-text) 10%, transparent); border-radius: 50%; color: var(--portfolio-muted); background: rgba(255,255,255,.035); text-decoration: none; }
.repo-launch-button,
.repo-launch-unavailable { min-height: 32px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 999px; padding: 0 10px; font-size: .66rem; font-weight: 820; text-decoration: none; }
.repo-launch-button { color: #fff; background: var(--portfolio-accent); box-shadow: 0 10px 24px color-mix(in srgb, var(--portfolio-accent) 26%, transparent); }
.repo-launch-unavailable { color: var(--portfolio-muted); background: color-mix(in srgb, var(--portfolio-text) 7%, transparent); }
.repo-launch-unavailable.wide { min-height: 38px; padding: 0 13px; }
.featured-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.project-card h3 { position: relative; z-index: 1; margin: 30px 0 0; color: inherit; font-family: var(--portfolio-display-font); font-size: 1.35rem; }
.project-card p { position: relative; z-index: 1; margin: 10px 0 0; color: var(--portfolio-muted); font-size: .82rem; line-height: 1.6; }
.project-card footer { position: relative; z-index: 1; display: flex; gap: 12px; margin-top: auto; padding-top: 22px; color: var(--portfolio-muted); font-size: .72rem; }
.project-ai-note { position: relative; z-index: 1; display: grid; gap: 7px; margin-top: 13px; border: 1px solid color-mix(in srgb, var(--portfolio-accent) 20%, transparent); border-radius: calc(var(--section-radius) * .45); padding: 11px 12px; background: color-mix(in srgb, var(--portfolio-accent) 9%, transparent); }
.project-ai-note > span { display: inline-flex; align-items: center; gap: 6px; color: var(--portfolio-accent); font-size: .64rem; font-weight: 850; letter-spacing: .08em; text-transform: uppercase; }
.project-ai-note p { margin: 0; color: var(--portfolio-muted); font-size: .76rem; line-height: 1.58; }

.featured-project { display: grid; grid-template-columns: .9fr 1.1fr; gap: 24px; align-items: stretch; }
.featured-copy { padding: 14px 0; }
.featured-copy > span { color: var(--portfolio-accent); font-size: .72rem; font-weight: 800; text-transform: uppercase; letter-spacing: .12em; }
.featured-copy h3 { margin: 18px 0 0; color: inherit; font-family: var(--portfolio-display-font); font-size: clamp(2rem,4vw,3.5rem); line-height: 1; letter-spacing: -.04em; }
.featured-copy p { margin: 18px 0 24px; color: var(--portfolio-muted); line-height: 1.75; }
.featured-image,
.image-block > div { min-height: 300px; border: 1px solid color-mix(in srgb, var(--portfolio-text) 9%, transparent); border-radius: calc(var(--section-radius) * .72); background-position: center; background-size: cover; overflow: hidden; }
.image-placeholder { width: 100%; height: 100%; min-height: inherit; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 10px; color: var(--portfolio-muted); background: radial-gradient(circle at 50% 25%, color-mix(in srgb, var(--portfolio-accent) 15%, transparent), transparent 45%), rgba(255,255,255,.025); }
.image-placeholder span { font-size: .78rem; }

.ai-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 13px; }
.ai-card { border: 1px solid color-mix(in srgb, var(--portfolio-text) 9%, transparent); border-radius: calc(var(--section-radius) * .65); padding: 17px; background: rgba(255,255,255,.03); }
.ai-card header { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.ai-card h3 { margin: 0; color: inherit; font-size: 1rem; }
.ai-card header > span { border-radius: 999px; padding: 5px 8px; color: #fff; background: var(--portfolio-accent); font-size: .65rem; }
.ai-card p { margin: 12px 0 0; color: var(--portfolio-muted); font-size: .8rem; line-height: 1.6; }
.ai-card > div { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }
.ai-card > div span { border-radius: 999px; padding: 5px 8px; color: var(--portfolio-text); background: color-mix(in srgb, var(--portfolio-accent) 9%, transparent); font-size: .65rem; }

.skill-cloud { display: flex; flex-wrap: wrap; gap: 9px; }
.skill-cloud span { border: 1px solid color-mix(in srgb, var(--portfolio-text) 11%, transparent); border-radius: 999px; padding: 9px 13px; color: var(--portfolio-text); background: rgba(255,255,255,.025); font-size: .8rem; font-weight: 650; }

.timeline { display: grid; gap: 22px; }
.timeline article { position: relative; padding-left: 24px; }
.timeline article::before { content: ''; position: absolute; left: 5px; top: 16px; bottom: -30px; width: 1px; background: color-mix(in srgb, var(--portfolio-accent) 25%, transparent); }
.timeline article:last-child::before { display: none; }
.timeline article > i { position: absolute; left: 0; top: 7px; width: 11px; height: 11px; border: 3px solid var(--portfolio-surface); border-radius: 50%; background: var(--portfolio-accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--portfolio-accent) 35%, transparent); }
.timeline-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.timeline h3 { margin: 0; color: inherit; font-size: 1rem; }
.timeline-head span { display: block; margin-top: 4px; color: var(--portfolio-accent); font-size: .74rem; }
.timeline time { color: var(--portfolio-muted); font-size: .72rem; white-space: nowrap; }
.timeline p { margin: 10px 0 0; color: var(--portfolio-muted); font-size: .82rem; line-height: 1.65; }

.contact-layout { display: flex; align-items: center; justify-content: space-between; gap: 30px; }
.contact-layout > p { max-width: 650px; margin: 0; color: inherit; font-family: var(--portfolio-display-font); font-size: clamp(1.3rem,3vw,2.2rem); line-height: 1.25; }
.contact-actions { display: flex; flex-wrap: wrap; gap: 9px; justify-content: flex-end; }
.background-accent .secondary-link { border-color: rgba(255,255,255,.24); color: #fff; }
.background-accent .primary-link { color: var(--portfolio-accent); background: #fff; box-shadow: none; }

.social-links { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 10px; }
.social-links a { min-height: 58px; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px; border: 1px solid color-mix(in srgb, var(--portfolio-text) 10%, transparent); border-radius: 15px; padding: 0 15px; color: inherit; background: rgba(255,255,255,.025); text-decoration: none; font-size: .82rem; font-weight: 700; transition: .18s ease; }
.social-links a:hover { border-color: color-mix(in srgb, var(--portfolio-accent) 45%, transparent); transform: translateY(-2px); }

.image-block { margin: 0; }
.image-block > div { min-height: 360px; }
.image-block figcaption { margin-top: 10px; color: var(--portfolio-muted); font-size: .75rem; }
blockquote { margin: 0; }
blockquote > :deep(svg) { color: var(--portfolio-accent); }
blockquote p { margin: 16px 0 0; color: inherit; font-family: var(--portfolio-display-font); font-size: clamp(1.4rem,3vw,2.6rem); line-height: 1.25; letter-spacing: -.025em; }
blockquote cite { display: block; margin-top: 16px; color: var(--portfolio-muted); font-size: .8rem; font-style: normal; }
.divider-line { width: 100%; border-radius: 999px; background: color-mix(in srgb, var(--portfolio-text) 15%, transparent); }
.spacer-block { width: 100%; }
.empty-state { min-height: 120px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 10px; border: 1px dashed color-mix(in srgb, var(--portfolio-text) 12%, transparent); border-radius: 16px; padding: 20px; color: var(--portfolio-muted); text-align: center; }
.empty-state :deep(svg) { color: var(--portfolio-accent); }
.empty-state span { font-size: .78rem; }

@media (min-width: 901px) {
  .hide-desktop { display: none !important; }
}

@media (max-width: 900px) {
  .portfolio-block { grid-column: span var(--span-tablet); }
  .hide-tablet { display: none !important; }
  .profile-hero { grid-template-columns: 1fr; min-height: auto; }
  .profile-visual { max-width: 340px; justify-self: center; }
  .featured-project { grid-template-columns: 1fr; }
  .contact-layout { align-items: flex-start; flex-direction: column; }
  .contact-actions { justify-content: flex-start; }
}

@media (max-width: 620px) {
  .portfolio-block { grid-column: span var(--span-mobile); }
  .hide-mobile { display: none !important; }
  .nested-column { grid-column: 1 / -1 !important; }
  .projects-grid, .ai-grid, .social-links { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: 1fr 1fr; }
  .profile-hero-copy h2 { font-size: 2.4rem; }
  .timeline-head { flex-direction: column; }
}
.repo-launch-button,
.repo-launch-unavailable {
  position: relative;
}

.repo-launch-button::after,
.repo-launch-unavailable::after {
  content: attr(data-tooltip);
  position: absolute;
  right: 0;
  bottom: calc(100% + 10px);
  z-index: 5000;
  width: min(280px, 72vw);
  border: 1px solid color-mix(in srgb, var(--portfolio-accent) 30%, rgba(255,255,255,.12));
  border-radius: 14px;
  padding: 11px 12px;
  opacity: 0;
  pointer-events: none;
  color: var(--portfolio-text);
  background: color-mix(in srgb, var(--portfolio-surface) 96%, #050816);
  box-shadow: 0 18px 48px rgba(0,0,0,.28);
  font-size: .72rem;
  font-weight: 650;
  line-height: 1.45;
  text-align: left;
  white-space: normal;
  transform: translateY(6px);
  transition: .18s ease;
}

.repo-launch-button:hover::after,
.repo-launch-unavailable:hover::after,
.repo-launch-button:focus-visible::after,
.repo-launch-unavailable:focus-visible::after {
  opacity: 1;
  transform: translateY(0);
}

</style>

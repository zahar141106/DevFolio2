<template>
  <div class="portfolio-preview">
    <header class="preview-toolbar">
      <div class="preview-title">
        <span class="preview-mark"><i></i><i></i></span>
        <div>
          <strong>Предпросмотр портфолио</strong>
          <small>Выберите шаблон, настройте и экспортируйте результат</small>
        </div>
      </div>

      <div class="template-switcher" aria-label="Выбор шаблона">
        <button
          v-for="option in templateOptions"
          :key="option.value"
          type="button"
          :class="{ active: selectedTemplate === option.value }"
          @click="changeTemplate(option.value)"
        >
          {{ option.label }}
        </button>
      </div>

      <button type="button" class="pdf-button" :disabled="isExporting" @click="exportPDF">
        <AppIcon :name="isExporting ? 'history' : 'download'" :size="18" />
        <span>{{ isExporting ? 'Формируем PDF…' : 'Скачать PDF' }}</span>
      </button>
    </header>

    <CustomTemplateEditor
      v-if="selectedTemplate === 'custom'"
      :github-data="portfolioData"
      :ai-analysis="aiAnalysis"
      :initial-layout="customLayout"
      @update:layout="handleCustomLayoutUpdate"
    />

    <div id="portfolio-print" class="print-area" :class="{ exporting: isExporting, custom: selectedTemplate === 'custom' }">
      <component
        :is="currentComponent"
        :githubData="portfolioData"
        :aiAnalysis="aiAnalysis"
        :layout="customLayout"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { usePortfolioStore } from '@/stores/portfolio'
import TemplateDefault from '@/components/PortfolioTemplates/TemplateDefault.vue'
import TemplateModern from '@/components/PortfolioTemplates/TemplateModern.vue'
import TemplateCustom from '@/components/PortfolioTemplates/TemplateCustom.vue'
import CustomTemplateEditor from '@/components/CustomTemplateEditor.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { exportToPDF } from '@/services/pdfExport'
import api from '@/services/api'
import {
  backendTemplateIdToName,
  loadCustomTemplate,
  loadSelectedTemplate,
  saveCustomTemplate,
  saveSelectedTemplate,
  templateNameToBackendId,
  validateCustomTemplate
} from '@/services/customTemplateStorage'

const store = usePortfolioStore()

const githubDataRaw = computed(() => store.githubData)
const selectedTemplateStore = computed(() => store.selectedTemplate)
const selectedReposStore = computed(() => store.selectedRepos)
const displayNameStore = computed(() => store.displayName)
const portfolioAvatarUrlStore = computed(() => store.portfolioAvatarUrl)

const selectedTemplate = ref(loadSelectedTemplate() || selectedTemplateStore.value || 'default')
const aiAnalysis = ref([])
const customLayout = ref(loadCustomTemplate())
const isExporting = ref(false)
let layoutSaveTimer = null

const templateOptions = [
  { value: 'default', label: 'Классический' },
  { value: 'modern', label: 'Современный' },
  { value: 'custom', label: 'Конструктор' }
]

const repoKey = (repo) => repo?.full_name || repo?.name || ''

const portfolioData = computed(() => {
  const data = githubDataRaw.value || {}

  const allRepos = Array.isArray(data.repos) ? data.repos : []
  const selected = Array.isArray(selectedReposStore.value) ? selectedReposStore.value : []

  let filteredRepos = allRepos

  if (selected.length > 0) {
    const matchedRepos = allRepos.filter((repo) => {
      const keys = [
        repo.name,
        repo.full_name,
        repoKey(repo)
      ].filter(Boolean)

      return keys.some((key) => selected.includes(key))
    })

    filteredRepos = matchedRepos.length ? matchedRepos : allRepos
  }

  return {
    ...data,
    repos: filteredRepos,
    display_name: displayNameStore.value || data.display_name,
    portfolio_avatar_url: portfolioAvatarUrlStore.value || data.portfolio_avatar_url,
    github_avatar_url: data.github_avatar_url,
    github_username: data.github_username,
    github_profile_name: data.github_profile_name,
    github_bio: data.github_bio,
    github_company: data.github_company,
    github_location: data.github_location,
    languages_stats: data.languages_stats,
    main_language: data.main_language,
    proficiency: data.proficiency,
    github_followers: data.github_followers,
    github_following: data.github_following
  }
})

const currentComponent = computed(() => {
  if (selectedTemplate.value === 'modern') return TemplateModern
  if (selectedTemplate.value === 'custom') return TemplateCustom
  return TemplateDefault
})

const changeTemplate = async (template) => {
  selectedTemplate.value = template
  store.setTemplate(template)
  saveSelectedTemplate(template)
  try {
    await api.put('/portfolio/settings', { templateId: templateNameToBackendId(template) })
  } catch (err) {
    console.warn('Не удалось сохранить шаблон на сервере. Локальный выбор сохранён в браузере.', err)
  }
}

const handleCustomLayoutUpdate = (layout) => {
  customLayout.value = layout
  if (layoutSaveTimer) clearTimeout(layoutSaveTimer)
  layoutSaveTimer = setTimeout(async () => {
    try {
      await api.put('/portfolio/settings', {
        templateId: 3,
        customLayout: layout
      })
    } catch (error) {
      console.warn('Не удалось сохранить кастомный шаблон на сервере. Локальная копия сохранена.', error)
    }
  }, 900)
}

const waitFrame = () => new Promise(resolve => requestAnimationFrame(resolve))

const exportPDF = async () => {
  if (isExporting.value) return

  if (selectedTemplate.value === 'custom') {
    customLayout.value = loadCustomTemplate()
    const issues = validateCustomTemplate(customLayout.value, portfolioData.value)
    if (issues.length) {
      const proceed = window.confirm(`Перед экспортом найдены замечания:

• ${issues.join('\n• ')}

Продолжить создание PDF?`)
      if (!proceed) return
    }
  }

  isExporting.value = true
  try {
    await nextTick()
    await waitFrame()
    const element = document.getElementById('portfolio-print')
    await exportToPDF(element, `portfolio_${portfolioData.value?.github_username || 'user'}.pdf`)
  } catch (error) {
    console.error('Не удалось экспортировать портфолио в PDF:', error)
  } finally {
    isExporting.value = false
  }
}

const loadAIAnalysis = async () => {
  try {
    const res = await api.get('/github/analyze')
    aiAnalysis.value = res.data.analyses || []
  } catch (err) {
    console.warn('Не удалось загрузить ИИ-анализ', err)
  }
}

onMounted(async () => {
  try {
    const settingsRes = await api.get('/portfolio/settings')
    store.loadSettings(settingsRes.data)
    selectedTemplate.value = loadSelectedTemplate() || backendTemplateIdToName(settingsRes.data.template_id)
    if (settingsRes.data.custom_layout) {
      customLayout.value = saveCustomTemplate(settingsRes.data.custom_layout)
    }

    if (!store.githubData) {
      const githubRes = await api.get('/github/data')
      store.setGithubData(githubRes.data)
    }

    await loadAIAnalysis()
  } catch (err) {
    console.warn('Не удалось загрузить данные портфолио', err)
  }
})

onBeforeUnmount(() => {
  if (layoutSaveTimer) clearTimeout(layoutSaveTimer)
})
</script>

<style scoped>
.portfolio-preview {
  position: relative;
  min-height: 100vh;
  padding: clamp(14px, 2.4vw, 30px);
  overflow-x: hidden;
  background:
    radial-gradient(circle at 12% 12%, rgba(124,92,255,.13), transparent 25%),
    radial-gradient(circle at 88% 22%, rgba(45,140,255,.08), transparent 24%),
    #080a11;
}

.preview-toolbar {
  position: relative;
  z-index: 4;
  width: min(100%, 1420px);
  min-height: 68px;
  display: grid;
  grid-template-columns: minmax(250px, 1fr) auto minmax(180px, 1fr);
  align-items: center;
  gap: 18px;
  margin: 0 auto 18px;
  border: 1px solid rgba(255,255,255,.09);
  border-radius: 18px;
  padding: 10px 12px;
  background: rgba(14,16,24,.86);
  box-shadow: 0 16px 50px rgba(0,0,0,.28);
  backdrop-filter: blur(20px);
}

.preview-title { display: flex; align-items: center; gap: 11px; min-width: 0; }
.preview-title > div { min-width: 0; }
.preview-title strong { display: block; overflow: hidden; color: #f5f6fa; font-family: var(--font-display); font-size: .86rem; text-overflow: ellipsis; white-space: nowrap; }
.preview-title small { display: block; margin-top: 3px; overflow: hidden; color: #777d90; font-size: .63rem; text-overflow: ellipsis; white-space: nowrap; }
.preview-mark { position: relative; width: 36px; height: 36px; flex: 0 0 auto; border-radius: 11px; background: linear-gradient(145deg,#8d71ff,#603be8); box-shadow: 0 10px 26px rgba(124,92,255,.3); }
.preview-mark i { position: absolute; width: 13px; height: 9px; border: 1.6px solid #fff; border-radius: 3px; }
.preview-mark i:first-child { top: 9px; left: 8px; }
.preview-mark i:last-child { right: 7px; bottom: 9px; background: rgba(255,255,255,.12); }

.template-switcher {
  display: flex;
  gap: 4px;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 11px;
  padding: 4px;
  background: rgba(255,255,255,.025);
}
.template-switcher button {
  min-height: 34px;
  border: 0;
  border-radius: 8px;
  padding: 0 12px;
  color: #858b9d;
  background: transparent;
  font-size: .68rem;
  font-weight: 700;
  cursor: pointer;
  transition: .18s ease;
}
.template-switcher button:hover { color: #d6d9e3; }
.template-switcher button.active { color: #fff; background: #252834; box-shadow: inset 0 0 0 1px rgba(255,255,255,.05); }

.pdf-button {
  justify-self: end;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 11px;
  padding: 0 15px;
  color: #fff;
  background: linear-gradient(135deg,#825fff,#6540e8);
  box-shadow: 0 11px 26px rgba(101,64,232,.28);
  font-size: .7rem;
  font-weight: 800;
  cursor: pointer;
  transition: .18s ease;
}
.pdf-button:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 14px 32px rgba(101,64,232,.38); }
.pdf-button:disabled { opacity: .65; cursor: wait; }

.print-area {
  position: relative;
  z-index: 1;
  width: min(100%, 1420px);
  margin: 0 auto;
  border: 1px solid rgba(255,255,255,.08);
  border-radius: 24px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 30px 80px rgba(0,0,0,.4);
}
.print-area.custom { background: transparent; }
.print-area.exporting { border-radius: 0; box-shadow: none; }

:global(.pdf-export-mode *) {
  animation: none !important;
  transition: none !important;
  caret-color: transparent !important;
}
:global(.pdf-export-mode [data-pdf-export-root="true"]) {
  contain: none !important;
  overflow: visible !important;
}
:global(.pdf-export-mode [data-pdf-export-root="true"] *) {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

@media (max-width: 900px) {
  .preview-toolbar { grid-template-columns: 1fr auto; }
  .template-switcher { order: 3; grid-column: 1 / -1; width: 100%; }
  .template-switcher button { flex: 1; }
}

@media (max-width: 620px) {
  .portfolio-preview { padding: 10px; }
  .preview-toolbar { grid-template-columns: 1fr; border-radius: 15px; }
  .preview-title { display: none; }
  .template-switcher { order: initial; grid-column: auto; }
  .pdf-button { width: 100%; justify-self: stretch; }
  .print-area { border-radius: 16px; }
}
</style>

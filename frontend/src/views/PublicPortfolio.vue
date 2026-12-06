<template>
  <div v-if="loading" class="loading">Загрузка портфолио...</div>
  <div v-else-if="error" class="error">{{ error }}</div>
  <div v-else>
    <component
      :is="templateComponent"
      :githubData="portfolioData"
      :aiAnalysis="aiAnalysis"
      :layout="customLayout"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'
import TemplateDefault from '@/components/PortfolioTemplates/TemplateDefault.vue'
import TemplateModern from '@/components/PortfolioTemplates/TemplateModern.vue'
import TemplateCustom from '@/components/PortfolioTemplates/TemplateCustom.vue'
import { getDefaultCustomTemplate, normalizeTemplate } from '@/services/customTemplateStorage'

const route = useRoute()
const slug = route.params.slug
const loading = ref(true)
const error = ref('')
const portfolioDataRaw = ref(null)
const templateId = ref(1)
const customLayout = ref(getDefaultCustomTemplate())

const normalizeAiAnalysis = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch (_) {
      return []
    }
  }
  return []
}

const aiAnalysis = computed(() => {
  const data = portfolioDataRaw.value || {}
  return normalizeAiAnalysis(data.aiAnalysis || data.ai_analysis || data.analyses)
})

const templateComponent = computed(() => {
  if (templateId.value === 3) return TemplateCustom
  if (templateId.value === 2) return TemplateModern
  return TemplateDefault
})

const portfolioData = computed(() => {
  const data = portfolioDataRaw.value
  if (!data) return {}
  return {
    ...data,
    display_name: data.portfolio?.displayName,
    portfolio_avatar_url: data.portfolio?.avatarUrl,
    github_avatar_url: data.portfolio?.avatarUrl,
    github_username: data.portfolio?.githubUsername,
    github_profile_name: data.portfolio?.displayName,
    github_bio: data.portfolio?.bio,
    repos: data.repos,
    languages_stats: data.languagesStats,
    main_language: data.mainLanguage,
    proficiency: data.proficiency || 'Intermediate',
    github_followers: data.portfolio?.followers,
    github_following: data.portfolio?.following
  }
})

onMounted(async () => {
  try {
    const res = await api.get(`/portfolio/public/${slug}`)
    portfolioDataRaw.value = res.data
    templateId.value = res.data.templateId || 1
    customLayout.value = normalizeTemplate(res.data.customLayout || getDefaultCustomTemplate())
    loading.value = false
  } catch (err) {
    error.value = 'Портфолио не найдено'
    loading.value = false
  }
})
</script>

<style scoped>
.loading,
.error {
  text-align: center;
  padding: 2rem;
  font-size: 1.2rem;
}

.error {
  color: #dc2626;
}
</style>

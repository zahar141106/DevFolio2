import { defineStore } from 'pinia'
import {
  backendTemplateIdToName,
  loadSelectedTemplate,
  saveSelectedTemplate
} from '@/services/customTemplateStorage'

const normalizeArray = (value) => {
  if (Array.isArray(value)) return value
  try {
    return JSON.parse(value || '[]')
  } catch (_) {
    return []
  }
}

export const usePortfolioStore = defineStore('portfolio', {
  state: () => ({
    githubData: null,
    selectedTemplate: loadSelectedTemplate() || 'default',
    selectedRepos: [],
    displayName: '',
    portfolioAvatarUrl: ''
  }),
  actions: {
    setGithubData(data) {
      this.githubData = data
    },
    setTemplate(template) {
      this.selectedTemplate = template
      saveSelectedTemplate(template)
    },
    setSelectedRepos(repos) {
      this.selectedRepos = repos
    },
    setDisplayName(name) {
      this.displayName = name
    },
    setPortfolioAvatarUrl(url) {
      this.portfolioAvatarUrl = url
    },
    loadSettings(settings) {
      this.displayName = settings.display_name || ''
      this.selectedRepos = normalizeArray(settings.selected_repos)
      this.portfolioAvatarUrl = settings.portfolio_avatar_url || ''
      this.selectedTemplate = loadSelectedTemplate() || backendTemplateIdToName(settings.template_id)
    }
  }
})

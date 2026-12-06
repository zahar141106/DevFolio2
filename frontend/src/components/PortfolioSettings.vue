<template>
  <div class="portfolio-settings">
    <section class="settings-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Profile</p>
          <h2>Настройки портфолио</h2>
        </div>
      </div>

      <div class="avatar-row">
        <img :src="portfolioAvatar" alt="Portfolio Avatar" class="avatar" />
        <div>
          <label for="portfolio-avatar" class="secondary-button">Загрузить аватар</label>
          <input id="portfolio-avatar" type="file" accept="image/*" @change="uploadAvatar" />
          <p>Этот аватар будет использоваться в публичной версии портфолио.</p>
        </div>
      </div>

      <label class="field">
        <span>Имя в портфолио</span>
        <input v-model.trim="displayName" placeholder="Иван Иванов" />
      </label>
    </section>

    <section class="settings-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Repositories</p>
          <h2>Проекты для показа</h2>
        </div>
        <span class="counter">{{ selectedRepoNames.length }} выбрано</span>
      </div>

      <div class="repo-checkboxes">
        <label v-for="repo in allRepos" :key="repo.full_name || repo.name" class="repo-check">
          <input type="checkbox" :value="repoKey(repo)" v-model="selectedRepoNames" />
          <span>
            <strong>{{ repo.name }}</strong>
            <small>
              {{ repo.language || 'Unknown' }} · {{ repo.stars || 0 }} stars
              <template v-if="repo.is_fork || repo.fork"> · fork</template>
            </small>
          </span>
        </label>
      </div>
    </section>

    <section class="settings-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Template</p>
          <h2>Шаблон</h2>
        </div>
      </div>

      <div class="template-options template-options-modern">
        <label class="template-option template-card classic-choice" :class="{ active: selectedTemplate === 'default' }">
          <input type="radio" value="default" v-model="selectedTemplate" />
          <span class="template-preview"><i></i><b></b><em></em></span>
          <span class="template-copy">
            <strong>Классический</strong>
            <small>Светлый editorial-дизайн для резюме и PDF</small>
          </span>
        </label>
        <label class="template-option template-card modern-choice" :class="{ active: selectedTemplate === 'modern' }">
          <input type="radio" value="modern" v-model="selectedTemplate" />
          <span class="template-preview"><i></i><b></b><em></em></span>
          <span class="template-copy">
            <strong>Современный</strong>
            <small>Тёмный glassmorphism с демо-кнопками проектов</small>
          </span>
        </label>
        <label class="template-option template-card custom-choice" :class="{ active: selectedTemplate === 'custom' }">
          <input type="radio" value="custom" v-model="selectedTemplate" />
          <span class="template-preview"><i></i><b></b><em></em></span>
          <span class="template-copy">
            <strong>Drag-and-drop</strong>
            <small>Mini-Tilda редактор с колонками и настройками</small>
          </span>
        </label>
      </div>

      <p class="template-help">
        Кастомный шаблон открывается в визуальном конструкторе: блоки можно добавлять, перетаскивать между колонками, менять размер и оформление. Изменения сохраняются автоматически локально и в профиле пользователя.
      </p>
    </section>

    <section class="settings-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Public link</p>
          <h2>Публичное портфолио</h2>
        </div>
      </div>

      <div class="share-link">
        <input :value="publicUrl" readonly />
        <button class="secondary-button" type="button" @click="copyShareLink">Копировать</button>
      </div>
    </section>

    <div class="action-buttons">
      <button class="primary-button" type="button" @click="saveSettings">Сохранить настройки</button>
      <button class="secondary-button" type="button" @click="goToPreview">Предпросмотр</button>
    </div>

    <p v-if="statusMessage" class="message success">{{ statusMessage }}</p>
    <p v-if="errorMessage" class="message error">{{ errorMessage }}</p>
  </div>
</template>

<script setup>
import { API_BASE_URL } from '@/services/config'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import { usePortfolioStore } from '@/stores/portfolio'
import {
  backendTemplateIdToName,
  loadSelectedTemplate,
  saveSelectedTemplate,
  templateNameToBackendId
} from '@/services/customTemplateStorage'

const router = useRouter()
const store = usePortfolioStore()

const displayName = ref('')
const selectedRepoNames = ref([])
const selectedTemplate = ref(loadSelectedTemplate() || 'default')
const publicSlug = ref('')
const allRepos = ref([])
const portfolioAvatarUrl = ref('')
const statusMessage = ref('')
const errorMessage = ref('')

const normalizeArray = (value) => {
  if (Array.isArray(value)) return value
  try {
    return JSON.parse(value || '[]')
  } catch (_) {
    return []
  }
}

const repoKey = (repo) => repo?.full_name || repo?.name || ''

const portfolioAvatar = computed(() => {
  if (portfolioAvatarUrl.value) {
    if (portfolioAvatarUrl.value.startsWith('http')) return portfolioAvatarUrl.value
    return `${API_BASE_URL}${portfolioAvatarUrl.value}`
  }
  return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%23090b12"/%3E%3Ctext x="50" y="55" text-anchor="middle" fill="%2367e8f9" font-family="Arial" font-size="12"%3ENo photo%3C/text%3E%3C/svg%3E'
})

const publicUrl = computed(() => {
  if (!publicSlug.value) return 'Ссылка появится после загрузки настроек'
  return `${window.location.origin}/portfolio/public/${publicSlug.value}`
})

const loadData = async () => {
  try {
    if (store.githubData?.repos) {
      allRepos.value = store.githubData.repos
    } else {
      const githubRes = await api.get('/github/data')
      allRepos.value = githubRes.data.repos || []
    }

    const settingsRes = await api.get('/portfolio/settings')
    displayName.value = settingsRes.data.display_name || ''
    const storedSelectedRepos = normalizeArray(settingsRes.data.selected_repos)
    selectedRepoNames.value = storedSelectedRepos.map((value) => {
      const matched = allRepos.value.find((repo) => repo.full_name === value || repo.name === value)
      return matched ? repoKey(matched) : value
    })
    selectedTemplate.value = loadSelectedTemplate() || backendTemplateIdToName(settingsRes.data.template_id)
    publicSlug.value = settingsRes.data.public_slug
    portfolioAvatarUrl.value = settingsRes.data.portfolio_avatar_url || ''

    store.loadSettings(settingsRes.data)
  } catch (err) {
    errorMessage.value = 'Не удалось загрузить настройки портфолио'
  }
}

const saveSettings = async () => {
  statusMessage.value = ''
  errorMessage.value = ''
  saveSelectedTemplate(selectedTemplate.value)
  try {
    const templateId = templateNameToBackendId(selectedTemplate.value)
    await api.put('/portfolio/settings', {
      displayName: displayName.value,
      selectedRepos: selectedRepoNames.value,
      templateId
    })
    store.setDisplayName(displayName.value)
    store.setSelectedRepos(selectedRepoNames.value)
    store.setPortfolioAvatarUrl(portfolioAvatarUrl.value)
    store.setTemplate(selectedTemplate.value)
    statusMessage.value = selectedTemplate.value === 'custom'
      ? 'Настройки сохранены. Кастомный интерфейс хранится в браузере.'
      : 'Настройки сохранены.'
  } catch (err) {
    errorMessage.value = 'Ошибка сохранения настроек'
  }
}

const uploadAvatar = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  const formData = new FormData()
  formData.append('avatar', file)

  try {
    const response = await api.post('/portfolio/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    portfolioAvatarUrl.value = response.data.avatarUrl
    store.setPortfolioAvatarUrl(response.data.avatarUrl)
    statusMessage.value = 'Аватар загружен.'
  } catch (err) {
    errorMessage.value = 'Ошибка загрузки аватара'
  }
}

const copyShareLink = async () => {
  try {
    await navigator.clipboard.writeText(publicUrl.value)
    statusMessage.value = 'Ссылка скопирована.'
  } catch (_) {
    errorMessage.value = 'Не удалось скопировать ссылку'
  }
}

const goToPreview = () => {
  saveSelectedTemplate(selectedTemplate.value)
  store.setTemplate(selectedTemplate.value)
  router.push('/portfolio')
}

onMounted(loadData)
</script>

<style scoped>
.portfolio-settings {
  display: grid;
  gap: 18px;
}

.settings-panel {
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.76);
  padding: 22px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #67e8f9;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h2,
p {
  margin: 0;
}

h2 {
  color: #f8fafc;
  font-size: 1.25rem;
  letter-spacing: 0;
}

p,
small,
.counter,
.template-help {
  color: #94a3b8;
}

.avatar-row {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 18px;
}

.avatar {
  width: 86px;
  height: 86px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(103, 232, 249, 0.32);
}

input[type='file'] {
  display: none;
}

.field span,
.repo-check strong {
  display: block;
}

.field span {
  margin-bottom: 7px;
  color: #cbd5e1;
  font-size: 0.9rem;
}

input {
  width: 100%;
  min-height: 44px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.78);
  color: #f8fafc;
  padding: 0 12px;
  outline: none;
}

input:focus {
  border-color: #22d3ee;
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.14);
}

.repo-checkboxes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
  max-height: 330px;
  overflow: auto;
  padding-right: 4px;
}

.repo-check {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  align-items: start;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 8px;
  padding: 12px;
  background: rgba(15, 23, 42, 0.52);
  color: #e2e8f0;
  cursor: pointer;
}

.repo-check input {
  width: 16px;
  min-height: 16px;
  margin-top: 3px;
}

.template-options {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.template-option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  padding: 0 14px;
  color: #cbd5e1;
  cursor: pointer;
}

.template-option.active {
  border-color: rgba(103, 232, 249, 0.34);
  background: rgba(34, 211, 238, 0.08);
  color: #f8fafc;
}

.template-option input {
  width: 16px;
  min-height: 16px;
}

.custom-choice {
  border-color: rgba(192, 132, 252, 0.25);
}

.template-help {
  margin-top: 12px;
  font-size: 0.9rem;
}

.share-link {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.primary-button,
.secondary-button {
  min-height: 42px;
  border-radius: 8px;
  padding: 0 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
}

.primary-button {
  border: 0;
  background: linear-gradient(135deg, #22d3ee, #a78bfa);
  color: #020617;
}

.secondary-button {
  border: 1px solid rgba(103, 232, 249, 0.24);
  background: rgba(34, 211, 238, 0.08);
  color: #e2e8f0;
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

@media (max-width: 680px) {
  .avatar-row,
  .panel-header {
    align-items: stretch;
    flex-direction: column;
  }

  .share-link {
    grid-template-columns: 1fr;
  }
}

.template-options-modern {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.template-card {
  position: relative;
  min-height: 178px;
  display: flex;
  align-items: stretch;
  flex-direction: column;
  gap: 12px;
  border-radius: 18px;
  padding: 12px;
  overflow: hidden;
  background: linear-gradient(180deg, rgba(15,23,42,.88), rgba(8,13,24,.96));
  transition: .22s ease;
}

.template-card:hover {
  transform: translateY(-2px);
  border-color: rgba(103,232,249,.34);
}

.template-card.active {
  border-color: rgba(103,232,249,.52);
  box-shadow: 0 18px 42px rgba(34,211,238,.08), inset 0 0 0 1px rgba(103,232,249,.1);
}

.template-card input {
  position: absolute;
  width: 1px;
  min-height: 1px;
  opacity: 0;
}

.template-preview {
  position: relative;
  min-height: 92px;
  display: block;
  border-radius: 14px;
  overflow: hidden;
  background: #0f172a;
}

.template-preview i,
.template-preview b,
.template-preview em {
  position: absolute;
  display: block;
  border-radius: 999px;
}

.template-preview i {
  left: 12px;
  top: 13px;
  width: 42%;
  height: 12px;
}

.template-preview b {
  left: 12px;
  top: 34px;
  width: 70%;
  height: 28px;
}

.template-preview em {
  left: 12px;
  right: 12px;
  bottom: 12px;
  height: 12px;
}

.classic-choice .template-preview { background: #f6efe3; }
.classic-choice .template-preview i { background: #25211d; }
.classic-choice .template-preview b { background: #fffaf2; }
.classic-choice .template-preview em { background: #eadbc4; }
.modern-choice .template-preview { background: radial-gradient(circle at 80% 0%, rgba(168,85,247,.34), transparent 38%), #050816; }
.modern-choice .template-preview i { background: #67e8f9; }
.modern-choice .template-preview b { background: rgba(255,255,255,.12); }
.modern-choice .template-preview em { background: rgba(167,139,250,.35); }
.custom-choice .template-preview { background: linear-gradient(135deg, #090a11, #19122d); }
.custom-choice .template-preview i { background: #7c5cff; }
.custom-choice .template-preview b { background: rgba(255,255,255,.1); }
.custom-choice .template-preview em { background: linear-gradient(90deg, #7c5cff, #44c9e9); }

.template-copy {
  display: grid;
  gap: 4px;
}

.template-copy strong {
  color: #f8fafc;
  font-size: .95rem;
}

.template-copy small {
  color: #94a3b8;
  line-height: 1.45;
}

@media (max-width: 900px) {
  .template-options-modern {
    grid-template-columns: 1fr;
  }
}

</style>

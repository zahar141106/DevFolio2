<template>
  <div class="profile-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">Account</p>
        <h1>Профиль</h1>
        <p>Управляйте именем, аватаром и GitHub-интеграцией.</p>
      </div>
    </header>

    <section class="panel profile-panel">
      <div class="avatar-section">
        <img :src="avatarUrl" alt="Avatar" class="avatar" />
        <div>
          <label for="avatar-upload" class="upload-button">Загрузить аватар</label>
          <input id="avatar-upload" type="file" accept="image/*" @change="onAvatarChange" />
          <p class="hint">Лучше использовать квадратное изображение от 200x200px.</p>
        </div>
      </div>

      <div class="form-grid">
        <label>
          <span>Отображаемое имя</span>
          <input v-model.trim="displayName" type="text" placeholder="Как вас называть?" />
        </label>
        <button class="secondary-button" type="button" :disabled="savingName" @click="updateName">
          {{ savingName ? 'Сохраняем...' : 'Сохранить имя' }}
        </button>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">GitHub</p>
          <h2>Интеграция</h2>
          <p>OAuth-вход сохраняет GitHub token автоматически. Ручной token оставлен как резервный способ подключения.</p>
        </div>
      </div>

      <div class="token-grid">
        <label>
          <span>Personal Access Token</span>
          <input v-model="githubToken" type="password" placeholder="ghp_..." />
          <router-link to="/token-guide" class="help-link">Где взять token</router-link>
        </label>
        <button class="primary-button" type="button" :disabled="!githubToken || savingToken" @click="saveToken">
          {{ savingToken ? 'Проверяем...' : githubConnected ? 'Обновить token' : 'Подключить token' }}
        </button>
      </div>

      <p v-if="tokenError" class="message error">{{ tokenError }}</p>
    </section>

    <section v-if="githubConnected" class="panel github-profile">
      <div class="github-head">
        <img :src="user.github_avatar_url" alt="GitHub Avatar" class="github-avatar" />
        <div>
          <p class="eyebrow">Connected</p>
          <h2>{{ user.github_profile_name || user.github_username }}</h2>
          <a :href="`https://github.com/${user.github_username}`" target="_blank" rel="noreferrer">@{{ user.github_username }}</a>
        </div>
      </div>

      <p v-if="user.github_bio" class="bio">{{ user.github_bio }}</p>

      <div class="github-stats">
        <div>
          <span>Синхронизировано</span>
          <strong>{{ profileReposCount }}</strong>
        </div>
        <div>
          <span>Форк-репозитории</span>
          <strong>{{ forkedReposCount }}</strong>
        </div>
        <div>
          <span>Оригинальные</span>
          <strong>{{ sourceReposCount }}</strong>
        </div>
        <div>
          <span>Подписчики</span>
          <strong>{{ user.github_followers || 0 }}</strong>
        </div>
        <div>
          <span>Подписки</span>
          <strong>{{ user.github_following || 0 }}</strong>
        </div>
      </div>

      <p class="stats-note">
        Количество берётся из последней синхронизации Dashboard, поэтому совпадает с портфолио и учитывает fork-репозитории.
      </p>
    </section>
  </div>
</template>

<script setup>
import { API_BASE_URL } from '@/services/config'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { usePortfolioStore } from '@/stores/portfolio'
import defaultAvatar from '@/assets/photo-no-loaded.png'

const router = useRouter()
const authStore = useAuthStore()
const portfolioStore = usePortfolioStore()
const user = computed(() => authStore.user || {})
const displayName = ref('')
const githubToken = ref('')
const savingName = ref(false)
const savingToken = ref(false)
const tokenError = ref('')
const githubData = ref(null)

const githubConnected = computed(() => Boolean(user.value?.github_username))
const syncedRepos = computed(() => Array.isArray(githubData.value?.repos) ? githubData.value.repos : [])
const profileReposCount = computed(() => syncedRepos.value.length || user.value?.github_public_repos || 0)
const forkedReposCount = computed(() => syncedRepos.value.filter((repo) => repo.is_fork || repo.fork).length)
const sourceReposCount = computed(() => syncedRepos.value.length ? syncedRepos.value.length - forkedReposCount.value : 0)

const avatarUrl = computed(() => {
  if (user.value?.avatar_url) return `${API_BASE_URL}${user.value.avatar_url}`
  if (user.value?.github_avatar_url) return user.value.github_avatar_url
  return defaultAvatar
})

const loadGithubStats = async () => {
  if (!githubConnected.value) {
    githubData.value = null
    return
  }

  try {
    const response = await api.get('/github/data')
    githubData.value = response.data
  } catch (err) {
    if (err.response?.status !== 404) {
      console.warn('Не удалось загрузить синхронизированную статистику GitHub', err)
    }
    githubData.value = null
  }
}

const loadProfile = async () => {
  await authStore.fetchUser()
  displayName.value = user.value?.name || ''
  await loadGithubStats()
}

const updateName = async () => {
  if (!displayName.value.trim()) return
  savingName.value = true
  try {
    await api.put('/user/profile', { name: displayName.value })
    authStore.setUser({ ...user.value, name: displayName.value })
  } catch (err) {
    console.error(err)
  } finally {
    savingName.value = false
  }
}

const onAvatarChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  const formData = new FormData()
  formData.append('avatar', file)

  try {
    const response = await api.post('/user/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    authStore.setUser({ ...user.value, avatar_url: response.data.avatarUrl })
  } catch (err) {
    console.error(err)
  }
}

const saveToken = async () => {
  savingToken.value = true
  tokenError.value = ''
  try {
    const response = await api.post('/user/github-token', { githubToken: githubToken.value })
    authStore.setUser({ ...user.value, ...response.data.user, github_token: githubToken.value })
    githubToken.value = ''

    try {
      const syncRes = await api.post('/github/sync')
      portfolioStore.setGithubData(syncRes.data.data)
      githubData.value = syncRes.data.data
      authStore.setUser({
        ...user.value,
        github_public_repos: syncRes.data.data?.repo_stats?.total || syncRes.data.data?.repos?.length || user.value.github_public_repos
      })
    } catch (syncErr) {
      console.warn('Не удалось автоматически синхронизировать GitHub', syncErr)
    }

    router.push('/dashboard')
  } catch (err) {
    tokenError.value = err.response?.data?.message || 'Ошибка при сохранении token'
  } finally {
    savingToken.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.profile-page {
  width: min(100%, 900px);
  margin: 0 auto;
  padding: 42px 20px 64px;
}

.page-header,
.panel {
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.76);
}

.page-header {
  padding: 30px;
  margin-bottom: 18px;
}

.panel {
  padding: 24px;
  margin-bottom: 18px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #67e8f9;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h1,
h2,
p {
  margin: 0;
}

h1 {
  color: #f8fafc;
  font-size: clamp(2rem, 5vw, 3rem);
  letter-spacing: 0;
}

h2 {
  color: #f8fafc;
  font-size: 1.25rem;
  letter-spacing: 0;
}

.page-header p,
.panel p,
.hint {
  color: #94a3b8;
  line-height: 1.55;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 22px;
}

.avatar,
.github-avatar {
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(103, 232, 249, 0.32);
}

.avatar {
  width: 92px;
  height: 92px;
}

.github-avatar {
  width: 64px;
  height: 64px;
}

input[type='file'] {
  display: none;
}

.upload-button,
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
}

.upload-button,
.secondary-button {
  border: 1px solid rgba(103, 232, 249, 0.24);
  background: rgba(34, 211, 238, 0.08);
  color: #e2e8f0;
}

.primary-button {
  border: 0;
  background: linear-gradient(135deg, #22d3ee, #a78bfa);
  color: #020617;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hint {
  margin-top: 8px;
  font-size: 0.88rem;
}

.form-grid,
.token-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 14px;
  align-items: end;
}

label span {
  display: block;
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

.help-link {
  display: inline-flex;
  margin-top: 8px;
  color: #67e8f9;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.9rem;
}

.message {
  margin-top: 14px;
  font-size: 0.9rem;
}

.error {
  color: #fca5a5;
}

.github-head {
  display: flex;
  align-items: center;
  gap: 16px;
}

.github-head a {
  color: #67e8f9;
  text-decoration: none;
}

.bio {
  margin-top: 18px;
}

.github-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  margin-top: 18px;
}

.github-stats div {
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 8px;
  padding: 14px;
  background: rgba(15, 23, 42, 0.52);
}

.github-stats span {
  display: block;
  color: #94a3b8;
  font-size: 0.88rem;
}

.github-stats strong {
  display: block;
  margin-top: 6px;
  color: #f8fafc;
  font-size: 1.4rem;
}

.stats-note {
  margin-top: 12px;
  color: #94a3b8;
  font-size: 0.9rem;
}

@media (max-width: 680px) {
  .avatar-section,
  .form-grid,
  .token-grid,
  .github-head {
    align-items: stretch;
    grid-template-columns: 1fr;
    flex-direction: column;
  }

  .github-stats {
    grid-template-columns: 1fr;
  }
}
</style>

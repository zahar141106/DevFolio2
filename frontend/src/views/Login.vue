<template>
  <section class="auth-shell">
    <div class="auth-panel">
      <div class="auth-kicker">GitHub Portfolio</div>
      <h1>Вход в аккаунт</h1>
      <p class="subtitle">Подключайтесь через GitHub или используйте email и пароль.</p>

      <button type="button" class="github-button" @click="loginWithGithub">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.26.82-.58 0-.287-.01-1.05-.015-2.06-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.082-.73.082-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.235-3.22-.123-.3-.535-1.52.117-3.16 0 0 1.008-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.29-1.552 3.297-1.23 3.297-1.23.653 1.64.24 2.86.118 3.16.768.84 1.233 1.91 1.233 3.22 0 4.61-2.804 5.62-5.476 5.92.43.37.824 1.102.824 2.22 0 1.602-.015 2.894-.015 3.287 0 .322.216.698.83.578C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" />
        </svg>
        Войти через GitHub
      </button>

      <div class="divider"><span>или</span></div>

      <form class="auth-form" @submit.prevent="handleLogin">
        <label>
          <span>Email</span>
          <input v-model="email" type="email" autocomplete="email" required autofocus />
        </label>

        <label>
          <span>Пароль</span>
          <input v-model="password" type="password" autocomplete="current-password" required />
        </label>

        <button type="submit" class="primary-button" :disabled="authStore.loading">
          {{ authStore.loading ? 'Входим...' : 'Войти' }}
        </button>
      </form>

      <p v-if="visibleError" class="message error">{{ visibleError }}</p>

      <p class="auth-footer">
        Нет аккаунта?
        <router-link to="/register">Создать аккаунт</router-link>
      </p>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const email = ref('')
const password = ref('')
const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

const oauthErrors = {
  github_config: 'GitHub OAuth не настроен на сервере.',
  github_missing_code: 'GitHub не вернул код авторизации.',
  github_token: 'Не удалось получить GitHub token.',
  github_email: 'У GitHub аккаунта нет подтвержденного email.',
  github_auth: 'Не удалось войти через GitHub.'
}

const visibleError = computed(() => {
  return authStore.error || oauthErrors[route.query.oauthError] || ''
})

const handleLogin = async () => {
  const success = await authStore.login(email.value, password.value)
  if (success) router.push('/dashboard')
}

const loginWithGithub = () => {
  const baseUrl = (api.defaults.baseURL || 'http://localhost:3000/api').replace(/\/$/, '')
  window.location.href = `${baseUrl}/auth/github`
}
</script>

<style scoped>
.auth-shell {
  min-height: calc(100vh - 72px);
  display: grid;
  place-items: center;
  padding: 48px 20px;
}

.auth-panel {
  width: min(100%, 420px);
  background: rgba(8, 13, 24, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 8px;
  padding: 32px;
  color: #e5e7eb;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.28);
}

.auth-kicker {
  width: max-content;
  margin-bottom: 16px;
  border: 1px solid rgba(34, 211, 238, 0.36);
  border-radius: 999px;
  padding: 4px 10px;
  color: #67e8f9;
  font-size: 0.78rem;
  letter-spacing: 0;
}

h1 {
  margin: 0;
  color: #f8fafc;
  font-size: 2rem;
  line-height: 1.1;
  letter-spacing: 0;
}

.subtitle {
  margin: 10px 0 24px;
  color: #94a3b8;
  line-height: 1.55;
}

.github-button,
.primary-button {
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.github-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #f8fafc;
  color: #0f172a;
}

.github-button svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0;
  color: #64748b;
  font-size: 0.86rem;
}

.divider::before,
.divider::after {
  content: '';
  height: 1px;
  flex: 1;
  background: rgba(148, 163, 184, 0.22);
}

.auth-form {
  display: grid;
  gap: 14px;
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

.primary-button {
  margin-top: 6px;
  background: linear-gradient(135deg, #22d3ee, #a78bfa);
  color: #020617;
}

.primary-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  margin-top: 16px;
  font-size: 0.92rem;
  line-height: 1.45;
}

.error {
  color: #fca5a5;
}

.auth-footer {
  margin-top: 24px;
  color: #94a3b8;
  text-align: center;
}

.auth-footer a {
  color: #67e8f9;
  text-decoration: none;
  font-weight: 700;
}

@media (max-width: 520px) {
  .auth-panel {
    padding: 24px;
  }
}
</style>

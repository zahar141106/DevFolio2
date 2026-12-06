<template>
  <section class="verify-shell">
    <div class="verify-panel">
      <div class="auth-kicker">Подтверждение почты</div>
      <h1>Введите код</h1>
      <p class="subtitle">
        Мы отправили шестизначный код на <strong>{{ email }}</strong>. Он действует 15 минут.
      </p>

      <form class="verify-form" @submit.prevent="verify">
        <input
          v-model="code"
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          placeholder="000000"
          maxlength="6"
          autofocus
        />

        <button type="submit" class="primary-button" :disabled="authStore.loading">
          {{ authStore.loading ? 'Проверяем...' : 'Подтвердить email' }}
        </button>
      </form>

      <p v-if="authStore.error" class="message error">{{ authStore.error }}</p>
      <p v-if="localMessage" class="message success">{{ localMessage }}</p>

      <button type="button" class="text-button" :disabled="resending" @click="resendCode">
        {{ resending ? 'Отправляем...' : 'Отправить код повторно' }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const code = ref('')
const resending = ref(false)
const localMessage = ref('')
const email = String(route.query.email || '')

onMounted(() => {
  if (!email) router.replace('/register')
})

const verify = async () => {
  localMessage.value = ''
  const normalizedCode = code.value.trim()

  if (!/^\d{6}$/.test(normalizedCode)) {
    authStore.error = 'Введите 6 цифр из письма'
    return
  }

  const success = await authStore.verifyEmail(email, normalizedCode)
  if (success) router.push('/dashboard')
}

const resendCode = async () => {
  resending.value = true
  localMessage.value = ''
  authStore.error = null

  try {
    const response = await api.post('/resend-verification', { email })
    localMessage.value = response.data.message || 'Новый код отправлен.'
  } catch (err) {
    authStore.error = err.response?.data?.message || 'Не удалось отправить код'
  } finally {
    resending.value = false
  }
}
</script>

<style scoped>
.verify-shell {
  min-height: calc(100vh - 72px);
  display: grid;
  place-items: center;
  padding: 48px 20px;
}

.verify-panel {
  width: min(100%, 430px);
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
}

h1 {
  margin: 0;
  color: #f8fafc;
  font-size: 2rem;
  letter-spacing: 0;
}

.subtitle {
  margin: 10px 0 24px;
  color: #94a3b8;
  line-height: 1.55;
}

.subtitle strong {
  color: #e2e8f0;
}

.verify-form {
  display: grid;
  gap: 14px;
}

input {
  width: 100%;
  min-height: 54px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.78);
  color: #f8fafc;
  padding: 0 12px;
  outline: none;
  text-align: center;
  font-size: 1.45rem;
  letter-spacing: 0.32em;
}

input:focus {
  border-color: #22d3ee;
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.14);
}

.primary-button {
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  background: linear-gradient(135deg, #22d3ee, #a78bfa);
  color: #020617;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.primary-button:disabled,
.text-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.text-button {
  margin-top: 22px;
  width: 100%;
  border: 0;
  background: transparent;
  color: #67e8f9;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}

.message {
  margin-top: 16px;
  font-size: 0.92rem;
  line-height: 1.45;
}

.success {
  color: #86efac;
}

.error {
  color: #fca5a5;
}
</style>

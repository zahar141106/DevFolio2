<template>
  <section class="auth-shell">
    <div class="auth-panel">
      <div class="auth-kicker">Email verification</div>
      <h1>Создание аккаунта</h1>
      <p class="subtitle">После регистрации отправим шестизначный код на указанную почту.</p>

      <form class="auth-form" @submit.prevent="handleRegister">
        <label>
          <span>Имя</span>
          <input v-model.trim="name" type="text" autocomplete="name" required autofocus />
          <small v-if="nameError">{{ nameError }}</small>
        </label>

        <label>
          <span>Email</span>
          <input v-model.trim="email" type="email" autocomplete="email" required />
          <small v-if="emailError">{{ emailError }}</small>
        </label>

        <label>
          <span>Пароль</span>
          <input v-model="password" type="password" autocomplete="new-password" required />
          <small v-if="passwordError">{{ passwordError }}</small>
        </label>

        <button type="submit" class="primary-button" :disabled="authStore.loading || !isFormValid">
          {{ authStore.loading ? 'Отправляем код...' : 'Зарегистрироваться' }}
        </button>
      </form>

      <p v-if="notice" class="message success">{{ notice }}</p>
      <p v-if="authStore.error" class="message error">{{ authStore.error }}</p>

      <p class="auth-footer">
        Уже есть аккаунт?
        <router-link to="/login">Войти</router-link>
      </p>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { validateEmail, validatePassword, validateName } from '@/utils/validate'

const name = ref('')
const email = ref('')
const password = ref('')
const notice = ref('')
const authStore = useAuthStore()
const router = useRouter()

const nameError = computed(() => {
  if (name.value && !validateName(name.value)) return 'Минимум 2 символа'
  return ''
})

const emailError = computed(() => {
  if (email.value && !validateEmail(email.value)) return 'Некорректный email'
  return ''
})

const passwordError = computed(() => {
  if (password.value && !validatePassword(password.value)) return 'Минимум 6 символов'
  return ''
})

const isFormValid = computed(() => {
  return validateName(name.value) && validateEmail(email.value) && validatePassword(password.value)
})

const handleRegister = async () => {
  if (!isFormValid.value) return
  notice.value = ''

  const response = await authStore.register(name.value, email.value, password.value)
  if (response.success && response.email) {
    notice.value = response.message || 'Код подтверждения отправлен.'
    router.push({ path: '/verify', query: { email: response.email } })
  }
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
  width: min(100%, 440px);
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

small {
  display: block;
  margin-top: 6px;
  color: #fca5a5;
}

.primary-button {
  width: 100%;
  min-height: 44px;
  margin-top: 6px;
  border: 0;
  border-radius: 8px;
  background: linear-gradient(135deg, #22d3ee, #a78bfa);
  color: #020617;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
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

.success {
  color: #86efac;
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

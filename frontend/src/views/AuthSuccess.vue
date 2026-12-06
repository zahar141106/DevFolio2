<template>
  <section class="status-shell">
    <div class="status-panel">
      <div class="loader"></div>
      <h1>Завершаем вход</h1>
      <p>Получаем профиль и переносим вас в кабинет.</p>
    </div>
  </section>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

onMounted(async () => {
  const token = route.query.token

  if (!token) {
    router.replace('/login')
    return
  }

  authStore.setSession(token)
  await authStore.fetchUser()
  router.replace('/dashboard')
})
</script>

<style scoped>
.status-shell {
  min-height: calc(100vh - 72px);
  display: grid;
  place-items: center;
  padding: 32px 20px;
}

.status-panel {
  width: min(100%, 360px);
  padding: 32px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.88);
  color: #e5e7eb;
  text-align: center;
}

.loader {
  width: 34px;
  height: 34px;
  margin: 0 auto 18px;
  border: 3px solid rgba(148, 163, 184, 0.25);
  border-top-color: #22d3ee;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

h1 {
  margin: 0 0 8px;
  color: #f8fafc;
  font-size: 1.5rem;
}

p {
  color: #94a3b8;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

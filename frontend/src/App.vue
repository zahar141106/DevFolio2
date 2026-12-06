<template>
  <div class="app-wrapper">
    <NavBar />
    <main class="main-content">
      <router-view />
    </main>
    <Footer v-if="route.name !== 'Home'" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import NavBar from '@/components/NavBar.vue'
import Footer from '@/components/Footer.vue'

const route = useRoute()
const authStore = useAuthStore()

onMounted(async () => {
  if (authStore.token) await authStore.fetchUser()
})
</script>

<style>
body {
  background:
    radial-gradient(circle at 12% 4%, rgba(124, 92, 255, .16), transparent 28%),
    radial-gradient(circle at 88% 18%, rgba(45, 140, 255, .11), transparent 24%),
    #080a11;
  color: #eef0f6;
  font-family: var(--font-ui);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display);
  letter-spacing: -.025em;
}

.app-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content { flex: 1; min-width: 0; }
</style>

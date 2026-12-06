<template>
  <nav class="navbar">
    <div class="nav-container">
      <router-link to="/" class="logo" aria-label="DevFolio">
        <span class="logo-mark" aria-hidden="true"><i></i><i></i></span>
        <span class="logo-text">DevFolio</span>
      </router-link>

      <button
        type="button"
        class="menu-button"
        :aria-expanded="mobileOpen"
        aria-label="Открыть меню"
        @click="mobileOpen = !mobileOpen"
      >
        <span :class="{ open: mobileOpen }"></span>
      </button>

      <div class="nav-links" :class="{ open: mobileOpen }">
        <template v-if="authStore.isAuthenticated">
          <router-link to="/dashboard" @click="mobileOpen = false">Портфолио</router-link>
          <router-link to="/profile" @click="mobileOpen = false">Профиль</router-link>
          <router-link to="/launch-guide" @click="mobileOpen = false">Запуск проектов</router-link>
          <span class="user-greeting">
            <span class="user-dot"></span>
            {{ authStore.user?.name || authStore.user?.github_username }}
          </span>
          <button type="button" class="logout-button" @click="logout">Выйти</button>
        </template>
        <template v-else>
          <router-link to="/login" @click="mobileOpen = false">Вход</router-link>
          <router-link to="/register" class="register-link" @click="mobileOpen = false">Создать портфолио</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const mobileOpen = ref(false)

const logout = () => {
  authStore.logout()
  mobileOpen.value = false
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid rgba(255, 255, 255, .075);
  background: rgba(8, 10, 17, .82);
  backdrop-filter: blur(22px) saturate(130%);
}

.nav-container {
  width: min(100%, 1320px);
  min-height: 70px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #f8f8fb;
  text-decoration: none;
}

.logo-mark {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: linear-gradient(145deg, #8c70ff, #5f3be8);
  box-shadow: 0 10px 28px rgba(124, 92, 255, .34);
}

.logo-mark i {
  position: absolute;
  width: 13px;
  height: 10px;
  border: 1.7px solid rgba(255, 255, 255, .96);
  border-radius: 3px;
}
.logo-mark i:first-child { top: 8px; left: 8px; }
.logo-mark i:last-child { right: 7px; bottom: 8px; background: rgba(255,255,255,.12); }

.logo-text {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -.035em;
}

.nav-links {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.nav-links a,
.logout-button,
.user-greeting {
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 0 12px;
  color: #aeb3c2;
  text-decoration: none;
  font-size: .82rem;
  font-weight: 650;
  transition: .18s ease;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  color: #fff;
  background: rgba(255,255,255,.055);
}

.register-link {
  margin-left: 4px;
  color: #fff !important;
  background: linear-gradient(135deg, #8060f6, #6844ee) !important;
  box-shadow: 0 10px 24px rgba(104,68,238,.25);
}
.register-link:hover { transform: translateY(-1px); box-shadow: 0 13px 28px rgba(104,68,238,.34); }

.user-greeting {
  max-width: 190px;
  gap: 7px;
  overflow: hidden;
  color: #858b9d;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.user-dot { width: 7px; height: 7px; flex: 0 0 auto; border-radius: 50%; background: #4ade80; box-shadow: 0 0 9px rgba(74,222,128,.65); }

.logout-button {
  background: transparent;
  cursor: pointer;
}
.logout-button:hover { color: #ff9dac; background: rgba(255,92,118,.08); }

.menu-button {
  display: none;
  width: 40px;
  height: 40px;
  place-items: center;
  border: 1px solid rgba(255,255,255,.09);
  border-radius: 11px;
  background: rgba(255,255,255,.035);
  cursor: pointer;
}
.menu-button span,
.menu-button span::before,
.menu-button span::after {
  width: 18px;
  height: 1.5px;
  display: block;
  border-radius: 99px;
  background: #d8dbe5;
  transition: .2s ease;
}
.menu-button span { position: relative; }
.menu-button span::before,
.menu-button span::after { content: ''; position: absolute; left: 0; }
.menu-button span::before { top: -6px; }
.menu-button span::after { top: 6px; }
.menu-button span.open { background: transparent; }
.menu-button span.open::before { top: 0; transform: rotate(45deg); }
.menu-button span.open::after { top: 0; transform: rotate(-45deg); }

@media (max-width: 760px) {
  .nav-container { min-height: 64px; padding: 0 16px; }
  .menu-button { display: grid; }
  .nav-links {
    position: absolute;
    left: 12px;
    right: 12px;
    top: calc(100% + 8px);
    display: grid;
    gap: 5px;
    border: 1px solid rgba(255,255,255,.09);
    border-radius: 16px;
    padding: 10px;
    opacity: 0;
    pointer-events: none;
    background: rgba(15,17,25,.98);
    box-shadow: 0 22px 60px rgba(0,0,0,.42);
    transform: translateY(-8px);
    transition: .2s ease;
  }
  .nav-links.open { opacity: 1; pointer-events: auto; transform: translateY(0); }
  .nav-links a,
  .logout-button,
  .user-greeting { width: 100%; justify-content: flex-start; }
  .register-link { margin-left: 0; justify-content: center !important; }
}
</style>

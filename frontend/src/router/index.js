import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import Dashboard from '@/views/Dashboard.vue'
import Profile from '@/views/Profile.vue'
import PortfolioPreview from '@/views/PortfolioPreview.vue'
import GithubTokenGuide from '@/views/GithubTokenGuide.vue'
import ProjectLaunchGuide from '@/views/ProjectLaunchGuide.vue'
import PublicPortfolio from '@/views/PublicPortfolio.vue'
import VerifyEmail from '@/views/VerifyEmail.vue'
import AuthSuccess from '@/views/AuthSuccess.vue'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/dashboard', name: 'Dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/login', name: 'Login', component: Login, meta: { guestOnly: true } },
  { path: '/register', name: 'Register', component: Register, meta: { guestOnly: true } },
  { path: '/verify', name: 'VerifyEmail', component: VerifyEmail, meta: { guestOnly: true } },
  { path: '/auth/success', name: 'AuthSuccess', component: AuthSuccess },
  { path: '/profile', name: 'Profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/token-guide', name: 'TokenGuide', component: GithubTokenGuide },
  { path: '/launch-guide', name: 'ProjectLaunchGuide', component: ProjectLaunchGuide },
  { path: '/portfolio', name: 'PortfolioPreview', component: PortfolioPreview, meta: { requiresAuth: true } },
  { path: '/portfolio/public/:slug', name: 'PublicPortfolio', component: PublicPortfolio }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const isAuthenticated = authStore.isAuthenticated

  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'Login' })
  } else if (to.meta.guestOnly && isAuthenticated) {
    next({ name: 'Dashboard' })
  } else {
    next()
  }
})

export default router

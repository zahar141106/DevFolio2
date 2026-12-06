import { defineStore } from 'pinia'
import api from '@/services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('access_token') || null,
    loading: false,
    error: null
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    getUser: (state) => state.user
  },
  actions: {
    setSession(token, user = null) {
      this.token = token
      this.user = user
      localStorage.setItem('access_token', token)
    },
    async register(name, email, password) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/register', { name, email, password })
        return {
          success: true,
          email: response.data.email,
          message: response.data.message
        }
      } catch (err) {
        this.error = err.response?.data?.message || 'Ошибка регистрации'
        return { success: false }
      } finally {
        this.loading = false
      }
    },
    async login(email, password) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/login', { email, password })
        this.setSession(response.data.token, response.data.user)
        return true
      } catch (err) {
        this.error = err.response?.data?.message || 'Неверные учетные данные'
        return false
      } finally {
        this.loading = false
      }
    },
    async verifyEmail(email, code) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/verify-email', { email, code })
        this.setSession(response.data.token, response.data.user)
        return true
      } catch (err) {
        this.error = err.response?.data?.message || 'Ошибка подтверждения email'
        return false
      } finally {
        this.loading = false
      }
    },
    async fetchUser() {
      if (!this.token) return
      try {
        const response = await api.get('/me')
        this.user = response.data
      } catch (err) {
        this.logout()
      }
    },
    setUser(userData) {
      this.user = userData
    },
    logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('access_token')
    }
  }
})

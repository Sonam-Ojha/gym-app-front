import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as authApi from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('gym_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('gym_user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)
  const role = computed(() => user.value?.role || null)
  const isAdmin = computed(() => ['admin', 'super_admin'].includes(role.value))
  const isStaff = computed(() => ['admin', 'super_admin', 'receptionist'].includes(role.value))
  const isTrainer = computed(() => role.value === 'trainer')

  async function login(credentials) {
    const res = await authApi.login(credentials)
    const { token: t, user: u } = res.data.data
    token.value = t
    user.value = u
    localStorage.setItem('gym_token', t)
    localStorage.setItem('gym_user', JSON.stringify(u))
    return u
  }

  async function logout() {
    try { await authApi.logout() } catch {}
    token.value = null
    user.value = null
    localStorage.removeItem('gym_token')
    localStorage.removeItem('gym_user')
  }

  async function fetchMe() {
    const res = await authApi.me()
    user.value = res.data.data
    localStorage.setItem('gym_user', JSON.stringify(user.value))
  }

  function hasRole(...roles) {
    return roles.includes(role.value)
  }

  return { token, user, isAuthenticated, role, isAdmin, isStaff, isTrainer, login, logout, fetchMe, hasRole }
})

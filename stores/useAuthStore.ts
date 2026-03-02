import { defineStore } from 'pinia'
import { adminApi } from '~/services/adminApi'
import type { AdminUser } from '~/types/admin'

interface AuthState {
  token: string | null
  admin: AdminUser | null
  permissions: string[]
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: null,
    admin: null,
    permissions: [],
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    hasPermission: (state) => (slug: string) => state.permissions.includes(slug),
    isSuper: (state) => state.admin?.roles?.some(r => r.slug === 'super_admin') ?? false,
    adminName: (state) => state.admin?.profile?.full_name || state.admin?.name || 'Admin',
    adminEmail: (state) => state.admin?.email || '',
    adminAvatar: (state) => state.admin?.profile?.avatar_url || null,
  },

  actions: {
    async login(email: string, password: string) {
      const res = await adminApi.login({ email, password })
      this.token = res.token
      localStorage.setItem('admin_token', res.token)
      // Always fetch full admin data (with permissions) after login
      await this.fetchMe()
    },

    async logout() {
      try {
        await adminApi.logout()
      } catch { /* ignore */ }
      this.token = null
      this.admin = null
      this.permissions = []
      localStorage.removeItem('admin_token')
    },

    async fetchMe() {
      const admin = await adminApi.me()
      this.admin = admin
      this.permissions = admin.permissions || []
    },

    initialize() {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('admin_token')
        if (token) {
          this.token = token
        }
      }
    },
  },
})

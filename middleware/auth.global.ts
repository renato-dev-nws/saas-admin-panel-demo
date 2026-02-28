import { useAuthStore } from '~/stores/useAuthStore'

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()

  // Always initialize token from localStorage first
  auth.initialize()

  // Public route
  if (to.path === '/login') {
    if (auth.isAuthenticated) {
      return navigateTo('/dashboard')
    }
    return
  }

  // No token → redirect to login
  if (!auth.token) {
    return navigateTo('/login')
  }

  // Has token but no admin data → fetch me
  if (!auth.admin) {
    try {
      await auth.fetchMe()
    } catch {
      auth.token = null
      auth.admin = null
      auth.permissions = []
      localStorage.removeItem('admin_token')
      return navigateTo('/login')
    }
  }
})

import { useAuthStore } from '~/stores/useAuthStore'
import { useToast } from 'primevue/usetoast'

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  const requiredPermission = to.meta.requiredPermission as string | undefined

  if (requiredPermission && !auth.permissions.includes(requiredPermission)) {
    return navigateTo('/dashboard')
  }
})

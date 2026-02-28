import { useAuthStore } from '~/stores/useAuthStore'

export function usePermission() {
  const auth = useAuthStore()

  const can = (permission: string): boolean => {
    return auth.permissions.includes(permission)
  }

  const canAny = (permissions: string[]): boolean => {
    return permissions.some(p => auth.permissions.includes(p))
  }

  const canAll = (permissions: string[]): boolean => {
    return permissions.every(p => auth.permissions.includes(p))
  }

  return { can, canAny, canAll }
}

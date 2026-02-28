import type { Directive } from 'vue'
import { useAuthStore } from '~/stores/useAuthStore'

export const vCan: Directive<HTMLElement, string> = {
  mounted(el, binding) {
    const auth = useAuthStore()
    if (!auth.permissions.includes(binding.value)) {
      el.style.display = 'none'
    }
  },
  updated(el, binding) {
    const auth = useAuthStore()
    if (!auth.permissions.includes(binding.value)) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  },
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('can', vCan)
})

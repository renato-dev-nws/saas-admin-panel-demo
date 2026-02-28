const STORAGE_KEY = 'admin_theme'

/**
 * Composable for dark/light theme management.
 * - Persists user choice in localStorage
 * - Falls back to system preference (prefers-color-scheme)
 * - Uses useState so the value is shared across all components
 */
export const useTheme = () => {
  // Shared reactive state across all component instances
  const isDark = useState<boolean>('theme-dark', () => {
    if (typeof window === 'undefined') return false
    return resolveInitialDark()
  })

  /** Apply the class to <html> + save preference */
  const applyTheme = (dark: boolean) => {
    if (typeof document === 'undefined') return
    if (dark) {
      document.documentElement.classList.add('p-dark')
    } else {
      document.documentElement.classList.remove('p-dark')
    }
  }

  /** Toggle dark ↔ light and persist */
  const toggle = () => {
    isDark.value = !isDark.value
    localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light')
    applyTheme(isDark.value)
  }

  /** Ensure the DOM matches the reactive state (call once on mount) */
  const initialize = () => {
    isDark.value = resolveInitialDark()
    applyTheme(isDark.value)
  }

  return { isDark, toggle, initialize }
}

/** Pure helper – reads localStorage / system preference */
function resolveInitialDark(): boolean {
  if (typeof window === 'undefined') return false
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'dark') return true
  if (stored === 'light') return false
  // No preference stored → follow the OS
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

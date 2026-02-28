<template>
  <div class="min-h-screen flex bg-surface-50 dark:bg-surface-950">
    <!-- Sidebar Overlay (Mobile) -->
    <div
      v-if="sidebarVisible"
      class="fixed inset-0 bg-black/50 z-40 lg:hidden"
      @click="sidebarVisible = false"
    />

    <!-- Sidebar -->
    <aside
      :class="[
        'fixed top-0 left-0 h-full bg-surface-0 dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700 z-50 transition-all duration-300 flex flex-col',
        sidebarCollapsed ? 'w-[4.5rem]' : 'w-64',
        sidebarVisible ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <!-- Logo -->
      <div class="flex items-center gap-2 px-4 h-16 border-b border-surface-200 dark:border-surface-700">
        <i class="pi pi-box text-primary text-xl flex-shrink-0"></i>
        <span v-if="!sidebarCollapsed" class="text-lg font-bold text-surface-900 dark:text-surface-0 truncate">
          SaaS Admin
        </span>
      </div>

      <!-- Menu -->
      <nav class="flex-1 overflow-y-auto py-4">
        <ul class="space-y-1 px-2">
          <li v-for="item in filteredMenu" :key="item.route">
            <NuxtLink
              :to="item.route"
              :class="[
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm',
                isActive(item.route)
                  ? 'bg-primary text-primary-contrast'
                  : 'text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800'
              ]"
              @click="sidebarVisible = false"
            >
              <Icon :icon="item.icon" class="text-xl flex-shrink-0" />
              <span v-if="!sidebarCollapsed" class="truncate">{{ item.label }}</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <!-- Collapse toggle (desktop) -->
      <div class="hidden lg:flex border-t border-surface-200 dark:border-surface-700 p-2">
        <button
          class="w-full flex items-center justify-center py-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500"
          @click="sidebarCollapsed = !sidebarCollapsed"
        >
          <i :class="sidebarCollapsed ? 'pi pi-angle-right' : 'pi pi-angle-left'" />
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <div :class="['flex-1 flex flex-col transition-all duration-300', sidebarCollapsed ? 'lg:ml-[4.5rem]' : 'lg:ml-64']">
      <!-- Header -->
      <header class="h-16 bg-surface-0 dark:bg-surface-900 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
        <div class="flex items-center gap-3">
          <button class="lg:hidden text-surface-500 hover:text-surface-700" @click="sidebarVisible = !sidebarVisible">
            <i class="pi pi-bars text-xl"></i>
          </button>
          <!-- Breadcrumb -->
          <Breadcrumb :model="breadcrumbItems" class="hidden sm:block">
            <template #item="{ item }">
              <NuxtLink v-if="item.route" :to="item.route" class="text-primary hover:underline text-sm">
                {{ item.label }}
              </NuxtLink>
              <span v-else class="text-surface-500 text-sm">{{ item.label }}</span>
            </template>
          </Breadcrumb>
        </div>

        <div class="flex items-center gap-3">
          <button
            class="text-surface-500 hover:text-surface-700 dark:hover:text-surface-300"
            @click="toggleDarkMode"
          >
            <i :class="isDark ? 'pi pi-sun' : 'pi pi-moon'" class="text-lg" />
          </button>
          <div class="relative">
            <button
              class="flex items-center gap-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg px-3 py-2 transition-colors"
              @click="toggleUserMenu"
            >
              <Avatar :label="avatarLabel" shape="circle" class="!w-8 !h-8 !text-sm" />
              <span class="hidden sm:block text-sm text-surface-700 dark:text-surface-200">{{ auth.adminName }}</span>
              <i class="pi pi-chevron-down text-xs text-surface-400" />
            </button>
            <Menu ref="userMenuRef" :model="userMenuItems" :popup="true" />
          </div>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 p-4 lg:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { useAuthStore } from '~/stores/useAuthStore'
import { usePermission } from '~/composables/usePermission'
import { useTheme } from '~/composables/useTheme'

const auth = useAuthStore()
const { can } = usePermission()
const route = useRoute()

const sidebarVisible = ref(false)
const sidebarCollapsed = ref(false)
const userMenuRef = ref()
const { isDark, toggle: toggleTheme, initialize: initTheme } = useTheme()

onMounted(() => {
  initTheme()
})

interface MenuItem {
  icon: string
  label: string
  route: string
  permission?: string
}

const menuItems: MenuItem[] = [
  { icon: 'mdi:view-dashboard', label: 'Dashboard', route: '/dashboard' },
  { icon: 'mdi:domain', label: 'Tenants', route: '/tenants', permission: 'view_tenants' },
  { icon: 'mdi:clipboard-list', label: 'Planos', route: '/plans', permission: 'manage_plans' },
  { icon: 'mdi:puzzle', label: 'Features', route: '/features', permission: 'manage_features' },
  { icon: 'mdi:tag-multiple', label: 'Promoções', route: '/promotions', permission: 'manage_billing' },
  { icon: 'mdi:account-group', label: 'Sys Users', route: '/sys-users', permission: 'manage_sys_users' },
  { icon: 'mdi:shield-lock', label: 'Roles', route: '/roles', permission: 'manage_sys_users' },
  { icon: 'mdi:cog', label: 'Configurações', route: '/settings/profile' },
]

const filteredMenu = computed(() =>
  menuItems.filter((item) => !item.permission || can(item.permission))
)

const isActive = (path: string) => {
  if (path === '/dashboard') return route.path === '/dashboard'
  return route.path.startsWith(path)
}

const avatarLabel = computed(() => {
  const name = auth.adminName
  return name ? name.charAt(0).toUpperCase() : 'A'
})

const breadcrumbItems = computed(() => {
  const parts = route.path.split('/').filter(Boolean)
  const items: any[] = [{ label: 'Home', route: '/dashboard' }]
  let path = ''
  parts.forEach((part, i) => {
    path += `/${part}`
    items.push({
      label: part.charAt(0).toUpperCase() + part.slice(1),
      route: i < parts.length - 1 ? path : undefined,
    })
  })
  return items
})

const userMenuItems = [
  {
    label: 'Meu Perfil',
    icon: 'pi pi-user',
    command: () => navigateTo('/settings/profile'),
  },
  {
    separator: true,
  },
  {
    label: 'Sair',
    icon: 'pi pi-sign-out',
    command: async () => {
      await auth.logout()
      navigateTo('/login')
    },
  },
]

const toggleUserMenu = (event: Event) => {
  userMenuRef.value.toggle(event)
}

const toggleDarkMode = () => {
  toggleTheme()
}
</script>

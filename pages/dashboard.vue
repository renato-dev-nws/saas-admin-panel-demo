<template>
  <div class="flex flex-col gap-6">
    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Dashboard</h1>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card v-for="stat in stats" :key="stat.label" class="shadow-sm">
        <template #content>
          <div class="flex items-center gap-4">
            <div :class="['rounded-xl p-3 flex items-center justify-center', stat.bgClass]">
              <Icon :icon="stat.icon" class="text-2xl text-white" />
            </div>
            <div>
              <p class="text-sm text-surface-500">{{ stat.label }}</p>
              <p class="text-2xl font-bold text-surface-900 dark:text-surface-0">{{ stat.value }}</p>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Recent Tenants -->
    <Card class="shadow-sm">
      <template #title>
        <div class="flex items-center justify-between">
          <span class="text-lg font-semibold">Tenants Recentes</span>
          <Button label="Ver todos" icon="pi pi-arrow-right" iconPos="right" text size="small" @click="navigateTo('/tenants')" />
        </div>
      </template>
      <template #content>
        <DataTable :value="recentTenants" :loading="loadingTenants" responsiveLayout="scroll" :rows="5">
          <Column field="name" header="Nome" />
          <Column field="subdomain" header="Subdomínio" />
          <Column field="status" header="Status">
            <template #body="{ data }">
              <SharedStatusBadge :status="data.status" />
            </template>
          </Column>
          <Column field="plan_name" header="Plano" />
          <Column field="created_at" header="Criado em">
            <template #body="{ data }">
              {{ formatDate(data.created_at) }}
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { adminApi } from '~/services/adminApi'
import { mapTenantRaw } from '~/types/tenant'
import type { Tenant } from '~/types/tenant'

definePageMeta({ layout: 'admin' })

const stats = ref([
  { label: 'Tenants', value: '—', icon: 'mdi:domain', bgClass: 'bg-blue-500' },
  { label: 'Planos Ativos', value: '—', icon: 'mdi:clipboard-list', bgClass: 'bg-green-500' },
  { label: 'Features', value: '—', icon: 'mdi:puzzle', bgClass: 'bg-purple-500' },
  { label: 'Administradores', value: '—', icon: 'mdi:account-group', bgClass: 'bg-orange-500' },
])

const recentTenants = ref<Tenant[]>([])
const loadingTenants = ref(false)

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR')
}

onMounted(async () => {
  loadingTenants.value = true
  try {
    const [tenantsRes, plansRes, featuresRes, usersRes] = await Promise.allSettled([
      adminApi.getTenants(1, 5),
      adminApi.getPlans(),
      adminApi.getFeatures(),
      adminApi.getUsers(1, 1),
    ])

    if (tenantsRes.status === 'fulfilled') {
      recentTenants.value = (tenantsRes.value.data || []).map(mapTenantRaw)
      stats.value[0].value = String(tenantsRes.value.total || recentTenants.value.length)
    }

    if (plansRes.status === 'fulfilled') {
      const plans = plansRes.value.data || []
      stats.value[1].value = String(plans.filter((p: any) => p.IsActive).length)
    }

    if (featuresRes.status === 'fulfilled') {
      stats.value[2].value = String((featuresRes.value.data || []).length)
    }

    if (usersRes.status === 'fulfilled') {
      stats.value[3].value = String(usersRes.value.total || 0)
    }
  } catch {
    // silently fail individual stats
  } finally {
    loadingTenants.value = false
  }
})
</script>

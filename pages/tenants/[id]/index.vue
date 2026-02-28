<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/tenants')" />
        <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
          {{ tenantStore.currentTenant?.name || 'Detalhes do Tenant' }}
        </h1>
        <SharedStatusBadge v-if="tenantStore.currentTenant" :status="tenantStore.currentTenant.status" />
      </div>
      <div class="flex gap-2">
        <Button
          v-can="'manage_tenants'"
          label="Alterar Status"
          icon="pi pi-sync"
          severity="secondary"
          outlined
          @click="openStatusDialog"
        />
        <Button
          v-can="'manage_plans'"
          label="Alterar Plano"
          icon="pi pi-box"
          severity="secondary"
          outlined
          @click="openPlanDialog"
        />
        <Button
          v-can="'manage_tenants'"
          label="Editar"
          icon="pi pi-pencil"
          @click="navigateTo(`/tenants/${route.params.id}/edit`)"
        />
      </div>
    </div>

    <SharedLoadingOverlay :visible="tenantStore.loading" />

    <TabView v-if="!tenantStore.loading" value="0">
      <!-- Tab 1: Info -->
      <TabPanel value="0" header="Informações">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-4" v-if="tenant">
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Nome</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ tenant.name }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Subdomínio</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ tenant.subdomain }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">URL Code</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ tenant.url_code }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Status</span>
            <div><SharedStatusBadge :status="tenant.status" /></div>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Domínio Personalizado</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ tenant.custom_domain || '—' }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Empresa?</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ tenant.is_company ? 'Sim' : 'Não' }}</span>
          </div>
          <div v-if="tenant.is_company" class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Nome da Empresa</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ tenant.company_name || '—' }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Plano</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ tenant.plan_name || '—' }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Ciclo de Cobrança</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ cycleLabel(tenant.billing_cycle) }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Preço Contratado</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">
              {{ tenant.contracted_price != null ? formatCurrency(tenant.contracted_price) : '—' }}
            </span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Criado em</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ formatDate(tenant.created_at) }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Atualizado em</span>
            <span class="font-medium text-surface-900 dark:text-surface-0">{{ formatDate(tenant.updated_at) }}</span>
          </div>
        </div>
      </TabPanel>

      <!-- Tab 2: Members -->
      <TabPanel value="1" header="Membros">
        <DataTable :value="tenantStore.members" :loading="loadingMembers" responsiveLayout="scroll" stripedRows>
          <template #empty>
            <SharedEmptyState message="Nenhum membro encontrado" />
          </template>
          <Column header="Membro" style="min-width: 14rem">
            <template #body="{ data }">
              <div class="flex items-center gap-3">
                <Avatar
                  :image="data.avatar_url || undefined"
                  :label="!data.avatar_url ? (data.full_name || data.name || data.email).charAt(0).toUpperCase() : undefined"
                  shape="circle"
                  size="normal"
                />
                <span class="font-medium">{{ data.full_name || data.name }}</span>
              </div>
            </template>
          </Column>
          <Column field="email" header="Email" />
          <Column header="Role">
            <template #body="{ data }">
              <Tag v-if="data.role_title" :value="data.role_title" severity="info" />
              <span v-else class="text-surface-400">—</span>
            </template>
          </Column>
          <Column header="Owner" style="width: 6rem">
            <template #body="{ data }">
              <i v-if="data.is_owner" class="pi pi-star-fill text-yellow-500" v-tooltip.top="'Proprietário'" />
            </template>
          </Column>
          <Column header="Status">
            <template #body="{ data }">
              <SharedStatusBadge :status="data.status" />
            </template>
          </Column>
        </DataTable>
      </TabPanel>

      <!-- Tab 3: Plan History -->
      <TabPanel value="2" header="Histórico de Planos">
        <DataTable :value="tenantStore.planHistory" :loading="loadingHistory" responsiveLayout="scroll" stripedRows>
          <template #empty>
            <SharedEmptyState message="Nenhum histórico de plano encontrado" />
          </template>
          <Column field="plan_name" header="Plano">
            <template #body="{ data }">
              <div class="flex items-center gap-2">
                <span>{{ data.plan_name }}</span>
                <Tag v-if="data.is_active" value="Ativo" severity="success" class="text-xs" />
              </div>
            </template>
          </Column>
          <Column field="billing_cycle" header="Ciclo">
            <template #body="{ data }">
              {{ cycleLabel(data.billing_cycle) }}
            </template>
          </Column>
          <Column field="base_price" header="Preço Base">
            <template #body="{ data }">
              {{ formatCurrency(data.base_price) }}
            </template>
          </Column>
          <Column field="contracted_price" header="Preço Contratado">
            <template #body="{ data }">
              {{ formatCurrency(data.contracted_price) }}
            </template>
          </Column>
          <Column field="promo_price" header="Preço Promo">
            <template #body="{ data }">
              {{ data.promo_price != null ? formatCurrency(data.promo_price) : '—' }}
            </template>
          </Column>
          <Column field="started_at" header="Início">
            <template #body="{ data }">
              {{ formatDate(data.started_at) }}
            </template>
          </Column>
          <Column field="ended_at" header="Fim">
            <template #body="{ data }">
              {{ data.ended_at ? formatDate(data.ended_at) : '—' }}
            </template>
          </Column>
        </DataTable>
      </TabPanel>
    </TabView>

    <!-- Status Dialog -->
    <Dialog v-model:visible="statusDialogVisible" header="Alterar Status" modal :style="{ width: '400px' }">
      <div class="flex flex-col gap-4 pt-2">
        <div class="flex flex-col gap-2">
          <label class="font-medium">Status</label>
          <Select
            v-model="statusForm.status"
            :options="statusOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione o status"
            class="w-full"
          />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text @click="statusDialogVisible = false" />
        <Button label="Salvar" icon="pi pi-check" @click="saveStatus" :loading="savingStatus" />
      </template>
    </Dialog>

    <!-- Change Plan Dialog -->
    <Dialog v-model:visible="planDialogVisible" header="Alterar Plano" modal :style="{ width: '500px' }">
      <div class="flex flex-col gap-4 pt-2">
        <div class="flex flex-col gap-2">
          <label class="font-medium">Plano</label>
          <Select
            v-model="planForm.plan_id"
            :options="activePlans"
            optionLabel="name"
            optionValue="id"
            placeholder="Selecione um plano"
            class="w-full"
            :loading="planStore.loading"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium">Ciclo de Cobrança</label>
          <Select
            v-model="planForm.billing_cycle"
            :options="cycleOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione o ciclo"
            class="w-full"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium">Promoção (opcional)</label>
          <Select
            v-model="planForm.promotion_id"
            :options="activePromotions"
            optionLabel="name"
            optionValue="id"
            placeholder="Nenhuma promoção"
            class="w-full"
            showClear
            :loading="promotionStore.loading"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium">Motivo (opcional)</label>
          <Textarea v-model="planForm.reason" rows="3" placeholder="Motivo da alteração" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text @click="planDialogVisible = false" />
        <Button label="Alterar Plano" icon="pi pi-check" @click="savePlan" :loading="savingPlan" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useTenantStore } from '~/stores/useTenantStore'
import { usePlanStore } from '~/stores/usePlanStore'
import { usePromotionStore } from '~/stores/usePromotionStore'
import { useApiError } from '~/composables/useApiError'
import type { ChangePlanRequest } from '~/types/tenant'

definePageMeta({
  layout: 'admin',
  middleware: 'permission',
  requiredPermission: 'view_tenants',
})

const route = useRoute()
const toast = useToast()
const tenantStore = useTenantStore()
const planStore = usePlanStore()
const promotionStore = usePromotionStore()
const { handleError } = useApiError()

const tenant = computed(() => tenantStore.currentTenant)
const loadingMembers = ref(false)
const loadingHistory = ref(false)

// Status dialog
const statusDialogVisible = ref(false)
const savingStatus = ref(false)
const statusForm = reactive({ status: '' as string })

const statusOptions = [
  { label: 'Ativo', value: 'active' },
  { label: 'Suspenso', value: 'suspended' },
  { label: 'Cancelado', value: 'cancelled' },
]

// Plan dialog
const planDialogVisible = ref(false)
const savingPlan = ref(false)
const planForm = reactive<ChangePlanRequest>({
  plan_id: '',
  billing_cycle: '',
  promotion_id: '',
  reason: '',
})

const cycleOptions = [
  { label: 'Mensal', value: 'monthly' },
  { label: 'Trimestral', value: 'quarterly' },
  { label: 'Semestral', value: 'semiannual' },
  { label: 'Anual', value: 'annual' },
]

const cycleLabels: Record<string, string> = {
  monthly: 'Mensal',
  quarterly: 'Trimestral',
  semiannual: 'Semestral',
  annual: 'Anual',
}

const cycleLabel = (cycle: string | null) => cycle ? (cycleLabels[cycle] || cycle) : '—'

const activePlans = computed(() => planStore.plans.filter((p) => p.is_active))
const activePromotions = computed(() => promotionStore.promotions.filter((p) => p.is_active))

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR')
}

const tenantId = computed(() => route.params.id as string)

const openStatusDialog = () => {
  statusForm.status = tenant.value?.status || 'active'
  statusDialogVisible.value = true
}

const saveStatus = async () => {
  savingStatus.value = true
  try {
    await tenantStore.updateStatus(tenantId.value, statusForm.status)
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Status atualizado com sucesso', life: 3000 })
    statusDialogVisible.value = false
    await tenantStore.fetchTenant(tenantId.value)
  } catch (err: any) {
    handleError(err)
  } finally {
    savingStatus.value = false
  }
}

const openPlanDialog = async () => {
  planForm.plan_id = ''
  planForm.billing_cycle = tenant.value?.billing_cycle || ''
  planForm.promotion_id = ''
  planForm.reason = ''
  planDialogVisible.value = true
  await Promise.allSettled([planStore.fetchPlans(), promotionStore.fetchPromotions()])
}

const savePlan = async () => {
  if (!planForm.plan_id || !planForm.billing_cycle) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: 'Selecione o plano e o ciclo', life: 3000 })
    return
  }
  savingPlan.value = true
  try {
    const payload: ChangePlanRequest = {
      plan_id: planForm.plan_id,
      billing_cycle: planForm.billing_cycle,
    }
    if (planForm.promotion_id) payload.promotion_id = planForm.promotion_id
    if (planForm.reason) payload.reason = planForm.reason

    await tenantStore.changePlan(tenantId.value, payload)
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Plano alterado com sucesso', life: 3000 })
    planDialogVisible.value = false
    await Promise.allSettled([
      tenantStore.fetchTenant(tenantId.value),
      tenantStore.fetchPlanHistory(tenantId.value),
    ])
  } catch (err: any) {
    handleError(err)
  } finally {
    savingPlan.value = false
  }
}

onMounted(async () => {
  try {
    await tenantStore.fetchTenant(tenantId.value)
  } catch (err: any) {
    handleError(err)
  }

  loadingMembers.value = true
  loadingHistory.value = true

  const [membersResult, historyResult] = await Promise.allSettled([
    tenantStore.fetchMembers(tenantId.value),
    tenantStore.fetchPlanHistory(tenantId.value),
  ])

  loadingMembers.value = false
  loadingHistory.value = false

  if (membersResult.status === 'rejected') handleError(membersResult.reason)
  if (historyResult.status === 'rejected') handleError(historyResult.reason)
})
</script>

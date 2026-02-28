<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Tenants</h1>
      <Button
        v-can="'manage_tenants'"
        label="Novo Tenant"
        icon="pi pi-plus"
        @click="navigateTo('/tenants/create')"
      />
    </div>

    <Card class="shadow-sm">
      <template #content>
        <DataTable
          :value="tenantStore.tenants"
          :loading="tenantStore.loading"
          :lazy="true"
          :paginator="true"
          :rows="pagination.pageSize.value"
          :totalRecords="tenantStore.total"
          :rowsPerPageOptions="[10, 20, 50]"
          @page="onPage"
          responsiveLayout="scroll"
          stripedRows
        >
          <Column field="name" header="Nome" />
          <Column field="subdomain" header="Subdomínio" />
          <Column field="status" header="Status">
            <template #body="{ data }">
              <SharedStatusBadge :status="data.status" />
            </template>
          </Column>
          <Column field="plan_name" header="Plano">
            <template #body="{ data }">
              {{ data.plan_name || '—' }}
            </template>
          </Column>
          <Column field="billing_cycle" header="Ciclo">
            <template #body="{ data }">
              {{ cycleLabel(data.billing_cycle) }}
            </template>
          </Column>
          <Column field="contracted_price" header="Preço (R$)">
            <template #body="{ data }">
              {{ data.contracted_price != null ? formatCurrency(data.contracted_price) : '—' }}
            </template>
          </Column>
          <Column field="created_at" header="Criado em">
            <template #body="{ data }">
              {{ formatDate(data.created_at) }}
            </template>
          </Column>
          <Column header="Ações" style="min-width: 12rem">
            <template #body="{ data }">
              <div class="flex gap-2">
                <Button
                  icon="pi pi-eye"
                  severity="info"
                  text
                  rounded
                  size="small"
                  v-tooltip.top="'Ver'"
                  @click="navigateTo(`/tenants/${data.id}`)"
                />
                <Button
                  v-can="'manage_tenants'"
                  icon="pi pi-pencil"
                  severity="warn"
                  text
                  rounded
                  size="small"
                  v-tooltip.top="'Editar'"
                  @click="navigateTo(`/tenants/${data.id}/edit`)"
                />
                <Button
                  v-can="'manage_tenants'"
                  icon="pi pi-sync"
                  severity="secondary"
                  text
                  rounded
                  size="small"
                  v-tooltip.top="'Alterar Status'"
                  @click="openStatusDialog(data)"
                />
                <Button
                  v-can="'manage_tenants'"
                  icon="pi pi-trash"
                  severity="danger"
                  text
                  rounded
                  size="small"
                  v-tooltip.top="'Remover'"
                  @click="handleDelete(data)"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- Status Dialog -->
    <Dialog v-model:visible="statusDialogVisible" header="Alterar Status" modal :style="{ width: '400px' }">
      <div class="flex flex-col gap-4 pt-2">
        <div class="flex flex-col gap-2">
          <label class="font-medium">Status</label>
          <Select
            v-model="selectedStatus"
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

    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useTenantStore } from '~/stores/useTenantStore'
import { usePagination } from '~/composables/usePagination'
import { useConfirmDialog } from '~/composables/useConfirmDialog'
import { useApiError } from '~/composables/useApiError'
import type { Tenant } from '~/types/tenant'

definePageMeta({
  layout: 'admin',
  middleware: 'permission',
  requiredPermission: 'view_tenants',
})

const toast = useToast()
const tenantStore = useTenantStore()
const pagination = usePagination(20)
const { confirmDelete } = useConfirmDialog()
const { handleError } = useApiError()

const statusDialogVisible = ref(false)
const selectedStatus = ref<string>('')
const selectedTenant = ref<Tenant | null>(null)
const savingStatus = ref(false)

const statusOptions = [
  { label: 'Ativo', value: 'active' },
  { label: 'Suspenso', value: 'suspended' },
  { label: 'Cancelado', value: 'cancelled' },
]

const cycleLabels: Record<string, string> = {
  monthly: 'Mensal',
  quarterly: 'Trimestral',
  semiannual: 'Semestral',
  annual: 'Anual',
}

const cycleLabel = (cycle: string | null) => cycle ? (cycleLabels[cycle] || cycle) : '—'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR')
}

const loadTenants = async () => {
  try {
    await tenantStore.fetchTenants(pagination.page.value, pagination.pageSize.value)
    pagination.total.value = tenantStore.total
  } catch (err: any) {
    handleError(err)
  }
}

const onPage = (event: { page: number; rows: number }) => {
  pagination.onPageChange(event)
  loadTenants()
}

const openStatusDialog = (tenant: Tenant) => {
  selectedTenant.value = tenant
  selectedStatus.value = tenant.status
  statusDialogVisible.value = true
}

const saveStatus = async () => {
  if (!selectedTenant.value) return
  savingStatus.value = true
  try {
    await tenantStore.updateStatus(selectedTenant.value.id, selectedStatus.value)
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Status atualizado com sucesso', life: 3000 })
    statusDialogVisible.value = false
    await loadTenants()
  } catch (err: any) {
    handleError(err)
  } finally {
    savingStatus.value = false
  }
}

const handleDelete = (tenant: Tenant) => {
  confirmDelete(`Deseja realmente remover o tenant "${tenant.name}"?`, async () => {
    try {
      await tenantStore.deleteTenant(tenant.id)
      toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Tenant removido com sucesso', life: 3000 })
      await loadTenants()
    } catch (err: any) {
      handleError(err)
    }
  })
}

onMounted(() => {
  loadTenants()
})
</script>

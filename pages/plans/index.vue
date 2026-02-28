<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Planos</h1>
      <Button label="Novo Plano" icon="pi pi-plus" @click="navigateTo('/plans/create')" />
    </div>

    <Card class="shadow-sm">
      <template #content>
        <DataTable :value="store.plans" :loading="store.loading" responsiveLayout="scroll" stripedRows>
          <template #empty>
            <SharedEmptyState message="Nenhum plano encontrado" />
          </template>
          <Column field="name" header="Nome" sortable />
          <Column field="plan_type" header="Tipo">
            <template #body="{ data }">
              <Tag :value="data.plan_type === 'business' ? 'Business' : 'Individual'" :severity="data.plan_type === 'business' ? 'info' : 'secondary'" />
            </template>
          </Column>
          <Column field="price" header="Preço" sortable>
            <template #body="{ data }">
              {{ formatCurrency(data.price) }}
            </template>
          </Column>
          <Column field="max_users" header="Max Users" />
          <Column field="is_multilang" header="Multilang">
            <template #body="{ data }">
              <i :class="data.is_multilang ? 'pi pi-check text-green-500' : 'pi pi-times text-red-400'" />
            </template>
          </Column>
          <Column field="is_active" header="Ativo">
            <template #body="{ data }">
              <SharedStatusBadge :status="data.is_active ? 'active' : 'inactive'" />
            </template>
          </Column>
          <Column field="features" header="Features">
            <template #body="{ data }">
              <div class="flex gap-1 flex-wrap">
                <Tag v-for="f in data.features" :key="f.id" :value="f.title" severity="secondary" class="text-xs" />
                <span v-if="!data.features?.length" class="text-surface-400 text-sm">—</span>
              </div>
            </template>
          </Column>
          <Column header="Ações" style="width: 8rem">
            <template #body="{ data }">
              <div class="flex gap-1">
                <Button icon="pi pi-pencil" text rounded size="small" severity="info" @click="navigateTo(`/plans/${data.id}/edit`)" v-tooltip="'Editar'" />
                <Button icon="pi pi-trash" text rounded size="small" severity="danger" @click="handleDelete(data)" v-tooltip="'Remover'" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { usePlanStore } from '~/stores/usePlanStore'
import { useConfirmDialog } from '~/composables/useConfirmDialog'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_plans' })

const store = usePlanStore()
const { confirmDelete } = useConfirmDialog()
const { handleError } = useApiError()
const toast = useToast()

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

const handleDelete = (plan: any) => {
  confirmDelete(`Remover o plano "${plan.name}"?`, async () => {
    try {
      await store.deletePlan(plan.id)
      toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Plano removido', life: 3000 })
      store.fetchPlans()
    } catch (error) {
      handleError(error)
    }
  })
}

onMounted(() => store.fetchPlans())
</script>

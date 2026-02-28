<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Promoções</h1>
      <Button label="Nova Promoção" icon="pi pi-plus" @click="navigateTo('/promotions/create')" />
    </div>

    <Card class="shadow-sm">
      <template #content>
        <DataTable :value="store.promotions" :loading="store.loading" responsiveLayout="scroll" stripedRows>
          <template #empty>
            <SharedEmptyState message="Nenhuma promoção encontrada" />
          </template>
          <Column field="name" header="Nome" sortable />
          <Column field="discount_type" header="Tipo Desconto">
            <template #body="{ data }">
              <Tag :value="data.discount_type === 'percent' ? 'Percentual' : 'Fixo'" :severity="data.discount_type === 'percent' ? 'info' : 'secondary'" />
            </template>
          </Column>
          <Column field="discount_value" header="Valor">
            <template #body="{ data }">
              {{ data.discount_type === 'percent' ? `${data.discount_value}%` : formatCurrency(data.discount_value) }}
            </template>
          </Column>
          <Column field="duration_months" header="Duração">
            <template #body="{ data }">
              {{ data.duration_months }} {{ data.duration_months === 1 ? 'mês' : 'meses' }}
            </template>
          </Column>
          <Column field="valid_from" header="Válida de">
            <template #body="{ data }">
              {{ formatDate(data.valid_from) }}
            </template>
          </Column>
          <Column field="valid_until" header="Válida até">
            <template #body="{ data }">
              {{ data.valid_until ? formatDate(data.valid_until) : 'Indefinido' }}
            </template>
          </Column>
          <Column field="is_active" header="Ativa">
            <template #body="{ data }">
              <SharedStatusBadge :status="data.is_active ? 'active' : 'inactive'" />
            </template>
          </Column>
          <Column header="Ações" style="width: 8rem">
            <template #body="{ data }">
              <div class="flex gap-1">
                <Button icon="pi pi-pencil" text rounded size="small" severity="info" @click="navigateTo(`/promotions/${data.id}/edit`)" v-tooltip="'Editar'" />
                <Button v-if="data.is_active" icon="pi pi-ban" text rounded size="small" severity="danger" @click="handleDeactivate(data)" v-tooltip="'Desativar'" />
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
import { usePromotionStore } from '~/stores/usePromotionStore'
import { useConfirmDialog } from '~/composables/useConfirmDialog'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_billing' })

const store = usePromotionStore()
const { confirmAction } = useConfirmDialog()
const { handleError } = useApiError()
const toast = useToast()

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

const formatDate = (dateStr: string) =>
  dateStr ? new Date(dateStr).toLocaleDateString('pt-BR') : '—'

const handleDeactivate = (promo: any) => {
  confirmAction(`Desativar a promoção "${promo.name}"?`, async () => {
    try {
      await store.deactivatePromotion(promo.id)
      toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Promoção desativada', life: 3000 })
      store.fetchPromotions()
    } catch (error) {
      handleError(error)
    }
  })
}

onMounted(() => store.fetchPromotions())
</script>

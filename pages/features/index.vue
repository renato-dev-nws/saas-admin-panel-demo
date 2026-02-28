<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Features</h1>
      <Button label="Nova Feature" icon="pi pi-plus" @click="navigateTo('/features/create')" />
    </div>

    <Card class="shadow-sm">
      <template #content>
        <DataTable :value="store.features" :loading="store.loading" responsiveLayout="scroll" stripedRows>
          <template #empty>
            <SharedEmptyState message="Nenhuma feature encontrada" />
          </template>
          <Column field="title" header="Título" sortable />
          <Column field="slug" header="Slug" />
          <Column field="code" header="Code" />
          <Column field="description" header="Descrição">
            <template #body="{ data }">
              {{ data.description || '—' }}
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
                <Button icon="pi pi-pencil" text rounded size="small" severity="info" @click="navigateTo(`/features/${data.id}/edit`)" v-tooltip="'Editar'" />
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
import { useFeatureStore } from '~/stores/useFeatureStore'
import { useConfirmDialog } from '~/composables/useConfirmDialog'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_features' })

const store = useFeatureStore()
const { confirmDelete } = useConfirmDialog()
const { handleError } = useApiError()
const toast = useToast()

const handleDelete = (feature: any) => {
  confirmDelete(`Remover a feature "${feature.title}"?`, async () => {
    try {
      await store.deleteFeature(feature.id)
      toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Feature removida', life: 3000 })
      store.fetchFeatures()
    } catch (error) {
      handleError(error)
    }
  })
}

onMounted(() => store.fetchFeatures())
</script>

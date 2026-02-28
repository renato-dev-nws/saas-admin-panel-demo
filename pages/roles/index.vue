<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Roles</h1>
      <Button label="Nova Role" icon="pi pi-plus" @click="navigateTo('/roles/create')" />
    </div>

    <Card class="shadow-sm">
      <template #content>
        <DataTable :value="store.roles" :loading="store.loading" responsiveLayout="scroll" stripedRows>
          <template #empty>
            <SharedEmptyState message="Nenhuma role encontrada" />
          </template>
          <Column field="title" header="Título" sortable />
          <Column field="slug" header="Slug" />
          <Column field="description" header="Descrição">
            <template #body="{ data }">
              {{ data.description || '—' }}
            </template>
          </Column>
          <Column header="Ações" style="width: 8rem">
            <template #body="{ data }">
              <div class="flex gap-1">
                <Button icon="pi pi-pencil" text rounded size="small" severity="info" @click="navigateTo(`/roles/${data.id}/edit`)" v-tooltip="'Editar'" />
                <Button icon="pi pi-trash" text rounded size="small" severity="danger" @click="handleDelete(data)" v-tooltip="'Remover'" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- Permissions Table -->
    <Card class="shadow-sm">
      <template #title>Permissões do Sistema</template>
      <template #content>
        <DataTable :value="store.permissions" responsiveLayout="scroll" stripedRows>
          <template #empty>
            <SharedEmptyState message="Nenhuma permissão encontrada" />
          </template>
          <Column field="title" header="Título" />
          <Column field="slug" header="Slug" />
          <Column field="description" header="Descrição">
            <template #body="{ data }">
              {{ data.description || '—' }}
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoleStore } from '~/stores/useRoleStore'
import { useConfirmDialog } from '~/composables/useConfirmDialog'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const store = useRoleStore()
const { confirmDelete } = useConfirmDialog()
const { handleError } = useApiError()
const toast = useToast()

const handleDelete = (role: any) => {
  confirmDelete(`Remover a role "${role.title}"? Admins com esta role terão o vínculo removido.`, async () => {
    try {
      await store.deleteRole(role.id)
      toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Role removida', life: 3000 })
      store.fetchRoles()
    } catch (error) {
      handleError(error)
    }
  })
}

onMounted(async () => {
  await Promise.all([
    store.fetchRoles(),
    store.fetchPermissions(),
  ])
})
</script>

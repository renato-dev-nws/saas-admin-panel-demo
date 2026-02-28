<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Administradores</h1>
      <Button label="Novo Administrador" icon="pi pi-plus" @click="navigateTo('/sys-users/create')" />
    </div>

    <Card class="shadow-sm">
      <template #content>
        <DataTable
          :value="store.users"
          :loading="store.loading"
          :lazy="true"
          :paginator="true"
          :rows="pagination.pageSize.value"
          :totalRecords="store.total"
          :rowsPerPageOptions="[10, 20, 50]"
          @page="onPage"
          responsiveLayout="scroll"
          stripedRows
        >
          <template #empty>
            <SharedEmptyState message="Nenhum administrador encontrado" />
          </template>
          <Column field="name" header="Nome">
            <template #body="{ data }">
              {{ data.name || '—' }}
            </template>
          </Column>
          <Column field="email" header="Email" />
          <Column field="status" header="Status">
            <template #body="{ data }">
              <SharedStatusBadge :status="data.status" />
            </template>
          </Column>
          <Column field="created_at" header="Criado em">
            <template #body="{ data }">
              {{ formatDate(data.created_at) }}
            </template>
          </Column>
          <Column header="Ações" style="width: 10rem">
            <template #body="{ data }">
              <div class="flex gap-1">
                <Button icon="pi pi-eye" text rounded size="small" @click="navigateTo(`/sys-users/${data.id}`)" v-tooltip="'Ver'" />
                <Button icon="pi pi-pencil" text rounded size="small" severity="info" @click="navigateTo(`/sys-users/${data.id}/edit`)" v-tooltip="'Editar'" />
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
import { useSysUserStore } from '~/stores/useSysUserStore'
import { usePagination } from '~/composables/usePagination'
import { useConfirmDialog } from '~/composables/useConfirmDialog'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const store = useSysUserStore()
const pagination = usePagination(20)
const { confirmDelete } = useConfirmDialog()
const { handleError } = useApiError()
const toast = useToast()

const formatDate = (dateStr: string) =>
  dateStr ? new Date(dateStr).toLocaleDateString('pt-BR') : '—'

const loadData = async () => {
  await store.fetchUsers(pagination.page.value, pagination.pageSize.value)
  pagination.total.value = store.total
}

const onPage = (event: any) => {
  pagination.onPageChange(event)
  loadData()
}

const handleDelete = (user: any) => {
  confirmDelete(`Remover o administrador "${user.name || user.email}"?`, async () => {
    try {
      await store.deleteUser(user.id)
      toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Administrador removido', life: 3000 })
      loadData()
    } catch (error) {
      handleError(error)
    }
  })
}

onMounted(loadData)
</script>

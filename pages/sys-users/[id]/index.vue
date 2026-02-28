<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/sys-users')" />
        <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
          {{ store.currentUser?.name || store.currentUser?.email || 'Detalhes do Administrador' }}
        </h1>
        <SharedStatusBadge v-if="store.currentUser" :status="store.currentUser.status" />
      </div>
      <Button
        label="Editar"
        icon="pi pi-pencil"
        @click="navigateTo(`/sys-users/${route.params.id}/edit`)"
      />
    </div>

    <SharedLoadingOverlay :visible="store.loading" />

    <div v-if="!store.loading && store.currentUser" class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <!-- Info Card -->
      <Card class="shadow-sm lg:col-span-2">
        <template #title>Informações</template>
        <template #content>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1">
              <span class="text-sm text-surface-500">Nome</span>
              <span class="font-medium">{{ store.currentUser.name || '—' }}</span>
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-sm text-surface-500">Email</span>
              <span class="font-medium">{{ store.currentUser.email }}</span>
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-sm text-surface-500">Status</span>
              <div><SharedStatusBadge :status="store.currentUser.status" /></div>
            </div>
            <div class="flex flex-col gap-1" v-if="store.currentUser.profile">
              <span class="text-sm text-surface-500">Cargo</span>
              <span class="font-medium">{{ store.currentUser.profile.title || '—' }}</span>
            </div>
            <div class="flex flex-col gap-1 md:col-span-2" v-if="store.currentUser.profile?.bio">
              <span class="text-sm text-surface-500">Bio</span>
              <span class="font-medium">{{ store.currentUser.profile.bio }}</span>
            </div>
          </div>
        </template>
      </Card>

      <!-- Roles Card -->
      <Card class="shadow-sm">
        <template #title>
          <div class="flex items-center justify-between">
            <span>Roles</span>
            <Button icon="pi pi-plus" size="small" rounded text @click="roleDialogVisible = true" v-tooltip="'Atribuir Role'" />
          </div>
        </template>
        <template #content>
          <div class="flex flex-col gap-2" v-if="store.currentUser.roles?.length">
            <div v-for="role in store.currentUser.roles" :key="role.id" class="flex items-center justify-between p-2 bg-surface-50 dark:bg-surface-800 rounded-lg">
              <div>
                <span class="font-medium text-sm">{{ role.title }}</span>
                <span class="text-xs text-surface-400 ml-2">{{ role.slug }}</span>
              </div>
              <Button icon="pi pi-times" text rounded size="small" severity="danger" @click="handleRemoveRole(role)" v-tooltip="'Remover'" />
            </div>
          </div>
          <p v-else class="text-surface-400 text-sm">Nenhuma role atribuída</p>
        </template>
      </Card>
    </div>

    <!-- Assign Role Dialog -->
    <Dialog v-model:visible="roleDialogVisible" header="Atribuir Role" modal :style="{ width: '400px' }">
      <div class="flex flex-col gap-4 pt-2">
        <Select
          v-model="selectedRoleId"
          :options="availableRoles"
          optionLabel="title"
          optionValue="id"
          placeholder="Selecione uma role"
          class="w-full"
        />
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text @click="roleDialogVisible = false" />
        <Button label="Atribuir" icon="pi pi-check" @click="handleAssignRole" :loading="assigningRole" :disabled="!selectedRoleId" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useSysUserStore } from '~/stores/useSysUserStore'
import { useRoleStore } from '~/stores/useRoleStore'
import { useConfirmDialog } from '~/composables/useConfirmDialog'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const route = useRoute()
const store = useSysUserStore()
const roleStore = useRoleStore()
const { confirmDelete } = useConfirmDialog()
const { handleError } = useApiError()
const toast = useToast()

const roleDialogVisible = ref(false)
const selectedRoleId = ref<number | null>(null)
const assigningRole = ref(false)

const availableRoles = computed(() => {
  const assignedIds = store.currentUser?.roles?.map(r => r.id) || []
  return roleStore.roles.filter(r => !assignedIds.includes(r.id))
})

const handleAssignRole = async () => {
  if (!selectedRoleId.value) return
  assigningRole.value = true
  try {
    await store.assignRole(route.params.id as string, selectedRoleId.value)
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Role atribuída', life: 3000 })
    roleDialogVisible.value = false
    selectedRoleId.value = null
    await store.fetchUser(route.params.id as string)
  } catch (error) {
    handleError(error)
  } finally {
    assigningRole.value = false
  }
}

const handleRemoveRole = (role: any) => {
  confirmDelete(`Remover a role "${role.title}" deste administrador?`, async () => {
    try {
      await store.removeRole(route.params.id as string, role.id)
      toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Role removida', life: 3000 })
      await store.fetchUser(route.params.id as string)
    } catch (error) {
      handleError(error)
    }
  })
}

onMounted(async () => {
  await Promise.all([
    store.fetchUser(route.params.id as string),
    roleStore.fetchRoles(),
  ])
})
</script>

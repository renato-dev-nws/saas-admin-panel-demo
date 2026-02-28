<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo(`/sys-users/${route.params.id}`)" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Editar Administrador</h1>
    </div>

    <SharedLoadingOverlay :visible="loading" />

    <Card v-if="!loading" class="shadow-sm">
      <template #title>Dados do Administrador</template>
      <template #content>
        <form @submit.prevent="handleSubmitUser" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Nome</label>
            <InputText v-model="userForm.name" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Email</label>
            <InputText v-model="userForm.email" type="email" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Status</label>
            <Select v-model="userForm.status" :options="statusOptions" optionLabel="label" optionValue="value" class="w-full" />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar" icon="pi pi-check" :loading="submittingUser" />
          </div>
        </form>
      </template>
    </Card>

    <!-- Profile Form -->
    <Card v-if="!loading" class="shadow-sm">
      <template #title>Perfil</template>
      <template #content>
        <form @submit.prevent="handleSubmitProfile" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Nome Completo</label>
            <InputText v-model="profileForm.full_name" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Cargo</label>
            <InputText v-model="profileForm.title" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Bio</label>
            <Textarea v-model="profileForm.bio" rows="3" class="w-full" />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar Perfil" icon="pi pi-check" :loading="submittingProfile" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useSysUserStore } from '~/stores/useSysUserStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const route = useRoute()
const store = useSysUserStore()
const { handleError } = useApiError()
const toast = useToast()

const loading = ref(true)
const submittingUser = ref(false)
const submittingProfile = ref(false)

const statusOptions = [
  { label: 'Ativo', value: 'active' },
  { label: 'Inativo', value: 'inactive' },
  { label: 'Suspenso', value: 'suspended' },
]

const userForm = reactive({
  name: '',
  email: '',
  status: 'active' as string,
})

const profileForm = reactive({
  full_name: '',
  title: '',
  bio: '',
})

const handleSubmitUser = async () => {
  submittingUser.value = true
  try {
    await store.updateUser(route.params.id as string, {
      name: userForm.name || undefined,
      email: userForm.email || undefined,
      status: userForm.status as any,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Administrador atualizado', life: 3000 })
  } catch (error) {
    handleError(error)
  } finally {
    submittingUser.value = false
  }
}

const handleSubmitProfile = async () => {
  submittingProfile.value = true
  try {
    await store.updateProfile(route.params.id as string, {
      full_name: profileForm.full_name || undefined,
      title: profileForm.title || undefined,
      bio: profileForm.bio || undefined,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Perfil atualizado', life: 3000 })
  } catch (error) {
    handleError(error)
  } finally {
    submittingProfile.value = false
  }
}

onMounted(async () => {
  try {
    await store.fetchUser(route.params.id as string)
    if (store.currentUser) {
      userForm.name = store.currentUser.name || ''
      userForm.email = store.currentUser.email
      userForm.status = store.currentUser.status

      if (store.currentUser.profile) {
        profileForm.full_name = store.currentUser.profile.full_name || ''
        profileForm.title = store.currentUser.profile.title || ''
        profileForm.bio = store.currentUser.profile.bio || ''
      }
    }
  } catch (error) {
    handleError(error)
  } finally {
    loading.value = false
  }
})
</script>

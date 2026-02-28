<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/sys-users')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Novo Administrador</h1>
    </div>

    <Card class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Email *</label>
            <InputText v-model="form.email" type="email" placeholder="admin@exemplo.com" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Senha *</label>
            <Password v-model="form.password" :feedback="false" toggleMask inputClass="w-full" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Nome Completo</label>
            <InputText v-model="form.full_name" placeholder="Nome completo" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Role</label>
            <Select
              v-model="form.role_slug"
              :options="roles"
              optionLabel="title"
              optionValue="slug"
              placeholder="Selecione uma role"
              class="w-full"
              :loading="loadingRoles"
              showClear
            />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Criar" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/sys-users')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useSysUserStore } from '~/stores/useSysUserStore'
import { useRoleStore } from '~/stores/useRoleStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const userStore = useSysUserStore()
const roleStore = useRoleStore()
const { handleError } = useApiError()
const toast = useToast()

const submitting = ref(false)
const loadingRoles = ref(false)
const roles = ref<any[]>([])

const form = reactive({
  email: '',
  password: '',
  full_name: '',
  role_slug: null as string | null,
})

const handleSubmit = async () => {
  if (!form.email || !form.password) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Email e senha são obrigatórios', life: 3000 })
    return
  }
  if (form.password.length < 6) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Senha deve ter no mínimo 6 caracteres', life: 3000 })
    return
  }
  submitting.value = true
  try {
    await userStore.createUser({
      email: form.email,
      password: form.password,
      full_name: form.full_name || undefined,
      role_slug: form.role_slug || undefined,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Administrador criado', life: 3000 })
    navigateTo('/sys-users')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  loadingRoles.value = true
  try {
    await roleStore.fetchRoles()
    roles.value = roleStore.roles
  } finally {
    loadingRoles.value = false
  }
})
</script>

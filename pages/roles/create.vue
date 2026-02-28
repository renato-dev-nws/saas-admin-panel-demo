<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/roles')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Nova Role</h1>
    </div>

    <Card class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Título *</label>
            <InputText v-model="form.title" placeholder="Título da role" class="w-full" @input="generateSlug" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Slug *</label>
            <InputText v-model="form.slug" placeholder="slug_da_role" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Descrição</label>
            <Textarea v-model="form.description" rows="3" class="w-full" />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Criar Role" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/roles')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRoleStore } from '~/stores/useRoleStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const store = useRoleStore()
const { handleError } = useApiError()
const toast = useToast()
const submitting = ref(false)

const form = reactive({
  title: '',
  slug: '',
  description: '',
})

const generateSlug = () => {
  form.slug = form.title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
}

const handleSubmit = async () => {
  if (!form.title || !form.slug) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Título e slug são obrigatórios', life: 3000 })
    return
  }
  submitting.value = true
  try {
    await store.createRole({
      title: form.title,
      slug: form.slug,
      description: form.description || undefined,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Role criada', life: 3000 })
    navigateTo('/roles')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}
</script>

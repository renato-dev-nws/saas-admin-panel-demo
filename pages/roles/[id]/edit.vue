<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/roles')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Editar Role</h1>
    </div>

    <SharedLoadingOverlay :visible="loading" />

    <Card v-if="!loading" class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Título</label>
            <InputText v-model="form.title" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Slug</label>
            <InputText :modelValue="roleSlug" disabled class="w-full opacity-60" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Descrição</label>
            <Textarea v-model="form.description" rows="3" class="w-full" />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/roles')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoleStore } from '~/stores/useRoleStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const route = useRoute()
const store = useRoleStore()
const { handleError } = useApiError()
const toast = useToast()

const loading = ref(true)
const submitting = ref(false)
const roleSlug = ref('')

const form = reactive({
  title: '',
  description: '',
})

const handleSubmit = async () => {
  submitting.value = true
  try {
    await store.updateRole(Number(route.params.id), {
      title: form.title,
      description: form.description || undefined,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Role atualizada', life: 3000 })
    navigateTo('/roles')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    await store.fetchRole(Number(route.params.id))
    if (store.currentRole) {
      form.title = store.currentRole.title
      form.description = store.currentRole.description || ''
      roleSlug.value = store.currentRole.slug
    }
  } catch (error) {
    handleError(error)
  } finally {
    loading.value = false
  }
})
</script>

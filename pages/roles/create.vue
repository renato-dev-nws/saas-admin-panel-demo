<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/roles')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Nova Role</h1>
    </div>

    <Card class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <TranslatableField
            v-model="form.title"
            v-model:translations="translationsTitle"
            field="title"
            label="Título"
            :is-multilang="true"
            system-locale="pt-BR"
            placeholder="Título da role"
            :required="true"
          />

          <div class="flex flex-col gap-2">
            <label class="font-medium">Slug *</label>
            <InputText v-model="form.slug" placeholder="slug_da_role" class="w-full" />
          </div>

          <TranslatableField
            v-model="form.description"
            v-model:translations="translationsDescription"
            field="description"
            label="Descrição"
            :is-multilang="true"
            system-locale="pt-BR"
            type="textarea"
          />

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
import { ref, reactive, watch } from 'vue'
import { useRoleStore } from '~/stores/useRoleStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_sys_users' })

const store = useRoleStore()
const { handleError } = useApiError()
const toast = useToast()
const submitting = ref(false)
const translationsTitle = ref<Record<string, string>>({})
const translationsDescription = ref<Record<string, string>>({})

const form = reactive({
  title: '',
  slug: '',
  description: '',
})

// Auto-generate slug from title while slug hasn't been manually edited
watch(() => form.title, (val) => {
  form.slug = val.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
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
      translations: {
        title: { 'pt-BR': form.title, ...translationsTitle.value },
        description: { 'pt-BR': form.description, ...translationsDescription.value },
      },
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

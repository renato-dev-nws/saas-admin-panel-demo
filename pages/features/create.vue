<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/features')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Nova Feature</h1>
    </div>

    <Card class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Título *</label>
            <InputText v-model="form.title" placeholder="Título da feature" class="w-full" @input="generateSlug" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Slug *</label>
            <InputText v-model="form.slug" placeholder="slug_da_feature" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Code * <small class="text-surface-400">(max 10 chars)</small></label>
            <InputText v-model="form.code" placeholder="FEAT" :maxlength="10" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Descrição</label>
            <Textarea v-model="form.description" rows="3" class="w-full" />
          </div>

          <div class="flex items-center gap-3">
            <Checkbox v-model="form.is_active" :binary="true" inputId="is_active" />
            <label for="is_active" class="font-medium">Ativa</label>
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Criar Feature" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/features')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useFeatureStore } from '~/stores/useFeatureStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_features' })

const store = useFeatureStore()
const { handleError } = useApiError()
const toast = useToast()
const submitting = ref(false)

const form = reactive({
  title: '',
  slug: '',
  code: '',
  description: '',
  is_active: true,
})

const generateSlug = () => {
  form.slug = form.title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
}

const handleSubmit = async () => {
  if (!form.title || !form.slug || !form.code) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Preencha os campos obrigatórios', life: 3000 })
    return
  }
  submitting.value = true
  try {
    await store.createFeature({
      title: form.title,
      slug: form.slug,
      code: form.code,
      description: form.description || undefined,
      is_active: form.is_active,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Feature criada', life: 3000 })
    navigateTo('/features')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}
</script>

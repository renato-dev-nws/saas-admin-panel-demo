<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/features')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Editar Feature</h1>
    </div>

    <SharedLoadingOverlay :visible="loading" />

    <Card v-if="!loading" class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <TranslatableField
            v-model="form.title"
            v-model:translations="translationsTitle"
            field="title"
            label="Título"
            :is-multilang="true"
            system-locale="pt-BR"
          />

          <div class="flex flex-col gap-2">
            <label class="font-medium">Slug</label>
            <InputText :modelValue="featureSlug" disabled class="w-full opacity-60" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Code</label>
            <InputText :modelValue="featureCode" disabled class="w-full opacity-60" />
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

          <div class="flex items-center gap-3">
            <Checkbox v-model="form.is_active" :binary="true" inputId="is_active" />
            <label for="is_active" class="font-medium">Ativa</label>
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/features')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useFeatureStore } from '~/stores/useFeatureStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_features' })

const route = useRoute()
const store = useFeatureStore()
const { handleError } = useApiError()
const toast = useToast()

const loading = ref(true)
const submitting = ref(false)
const featureSlug = ref('')
const featureCode = ref('')
const translationsTitle = ref<Record<string, string>>({})
const translationsDescription = ref<Record<string, string>>({})

const form = reactive({
  title: '',
  description: '',
  is_active: true,
})

const handleSubmit = async () => {
  submitting.value = true
  try {
    await store.updateFeature(route.params.id as string, {
      title: form.title,
      description: form.description || undefined,
      is_active: form.is_active,
      translations: {
        title: { 'pt-BR': form.title, ...translationsTitle.value },
        description: { 'pt-BR': form.description, ...translationsDescription.value },
      },
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Feature atualizada', life: 3000 })
    navigateTo('/features')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    await store.fetchFeature(route.params.id as string)
    if (store.currentFeature) {
      form.title = store.currentFeature.title
      form.description = store.currentFeature.description || ''
      form.is_active = store.currentFeature.is_active
      featureSlug.value = store.currentFeature.slug
      featureCode.value = store.currentFeature.code
      const t = store.currentFeature.translations || {}
      const { 'pt-BR': _t, ...titleRest } = t.title || {}
      const { 'pt-BR': _d, ...descRest } = t.description || {}
      translationsTitle.value = titleRest
      translationsDescription.value = descRest
    }
  } catch (error) {
    handleError(error)
  } finally {
    loading.value = false
  }
})
</script>

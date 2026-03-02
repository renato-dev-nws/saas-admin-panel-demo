<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/plans')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Editar Plano</h1>
    </div>

    <SharedLoadingOverlay :visible="loading" />

    <Card v-if="!loading" class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <TranslatableField
            v-model="form.name"
            v-model:translations="translationsName"
            field="name"
            label="Nome"
            :is-multilang="true"
            system-locale="pt-BR"
          />

          <TranslatableField
            v-model="form.description"
            v-model:translations="translationsDescription"
            field="description"
            label="Descrição"
            :is-multilang="true"
            system-locale="pt-BR"
            type="textarea"
          />

          <div class="flex flex-col gap-2">
            <label class="font-medium">Preço</label>
            <InputNumber v-model="form.price" mode="currency" currency="BRL" locale="pt-BR" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Max Usuários</label>
            <InputNumber v-model="form.max_users" :min="1" class="w-full" />
          </div>

          <div class="flex items-center gap-3">
            <Checkbox v-model="form.is_multilang" :binary="true" inputId="is_multilang" />
            <label for="is_multilang" class="font-medium">Multi-idioma</label>
          </div>

          <div class="flex items-center gap-3">
            <Checkbox v-model="form.is_active" :binary="true" inputId="is_active" />
            <label for="is_active" class="font-medium">Ativo</label>
          </div>

          <!-- Feature management -->
          <div class="flex flex-col gap-2">
            <label class="font-medium">Features do Plano</label>
            <MultiSelect
              v-model="selectedFeatureIds"
              :options="allFeatures"
              optionLabel="title"
              optionValue="id"
              placeholder="Selecione features"
              class="w-full"
              display="chip"
            />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/plans')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { usePlanStore } from '~/stores/usePlanStore'
import { useFeatureStore } from '~/stores/useFeatureStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_plans' })

const route = useRoute()
const planStore = usePlanStore()
const featureStore = useFeatureStore()
const { handleError } = useApiError()
const toast = useToast()

const loading = ref(true)
const submitting = ref(false)
const allFeatures = ref<any[]>([])
const selectedFeatureIds = ref<string[]>([])
const originalFeatureIds = ref<string[]>([])
const translationsName = ref<Record<string, string>>({})
const translationsDescription = ref<Record<string, string>>({})

const form = reactive({
  name: '',
  description: '',
  price: 0,
  max_users: 1,
  is_multilang: false,
  is_active: true,
})

const handleSubmit = async () => {
  submitting.value = true
  try {
    await planStore.updatePlan(route.params.id as string, {
      name: form.name,
      description: form.description || undefined,
      price: form.price,
      max_users: form.max_users,
      is_multilang: form.is_multilang,
      is_active: form.is_active,
      translations: {
        name: { 'pt-BR': form.name, ...translationsName.value },
        description: { 'pt-BR': form.description, ...translationsDescription.value },
      },
    })

    // Sync features
    const toAdd = selectedFeatureIds.value.filter(id => !originalFeatureIds.value.includes(id))
    const toRemove = originalFeatureIds.value.filter(id => !selectedFeatureIds.value.includes(id))

    for (const fid of toAdd) {
      await planStore.addFeature(route.params.id as string, fid)
    }
    for (const fid of toRemove) {
      await planStore.removeFeature(route.params.id as string, fid)
    }

    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Plano atualizado', life: 3000 })
    navigateTo('/plans')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      planStore.fetchPlan(route.params.id as string),
      featureStore.fetchFeatures(),
    ])
    allFeatures.value = featureStore.features

    if (planStore.currentPlan) {
      const p = planStore.currentPlan
      form.name = p.name
      form.description = p.description || ''
      form.price = p.price
      form.max_users = p.max_users
      form.is_multilang = p.is_multilang
      form.is_active = p.is_active
      selectedFeatureIds.value = p.features.map(f => f.id)
      originalFeatureIds.value = [...selectedFeatureIds.value]
      // Load existing translations (exclude pt-BR — that's the main model value)
      const t = p.translations || {}
      const { 'pt-BR': _n, ...nameRest } = t.name || {}
      const { 'pt-BR': _d, ...descRest } = t.description || {}
      translationsName.value = nameRest
      translationsDescription.value = descRest
    }
  } catch (error) {
    handleError(error)
  } finally {
    loading.value = false
  }
})
</script>

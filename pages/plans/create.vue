<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/plans')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Novo Plano</h1>
    </div>

    <Card class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <TranslatableField
            v-model="form.name"
            v-model:translations="translationsName"
            field="name"
            label="Nome"
            :is-multilang="true"
            system-locale="pt-BR"
            placeholder="Nome do plano"
            :required="true"
          />

          <TranslatableField
            v-model="form.description"
            v-model:translations="translationsDescription"
            field="description"
            label="Descrição"
            :is-multilang="true"
            system-locale="pt-BR"
            type="textarea"
            placeholder="Descrição do plano"
          />

          <div class="flex flex-col gap-2">
            <label class="font-medium">Tipo *</label>
            <Select v-model="form.plan_type" :options="typeOptions" optionLabel="label" optionValue="value" placeholder="Selecione" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Preço *</label>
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

          <div class="flex flex-col gap-2">
            <label class="font-medium">Features</label>
            <MultiSelect
              v-model="form.feature_ids"
              :options="features"
              optionLabel="title"
              optionValue="id"
              placeholder="Selecione features"
              :loading="loadingFeatures"
              class="w-full"
              display="chip"
            />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Criar Plano" icon="pi pi-check" :loading="submitting" />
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

const planStore = usePlanStore()
const featureStore = useFeatureStore()
const { handleError } = useApiError()
const toast = useToast()

const submitting = ref(false)
const loadingFeatures = ref(false)
const features = ref<any[]>([])
const translationsName = ref<Record<string, string>>({})
const translationsDescription = ref<Record<string, string>>({})

const typeOptions = [
  { label: 'Individual', value: 'individual' },
  { label: 'Business', value: 'business' },
]

const form = reactive({
  name: '',
  description: '',
  plan_type: 'individual' as 'individual' | 'business',
  price: 0,
  max_users: 1,
  is_multilang: false,
  feature_ids: [] as string[],
})

const handleSubmit = async () => {
  if (!form.name || !form.plan_type) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Preencha os campos obrigatórios', life: 3000 })
    return
  }
  submitting.value = true
  try {
    await planStore.createPlan({
      name: form.name,
      description: form.description || undefined,
      plan_type: form.plan_type,
      price: form.price,
      max_users: form.max_users,
      is_multilang: form.is_multilang,
      feature_ids: form.feature_ids.length > 0 ? form.feature_ids : undefined,
      translations: {
        name: { 'pt-BR': form.name, ...translationsName.value },
        description: { 'pt-BR': form.description, ...translationsDescription.value },
      },
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Plano criado', life: 3000 })
    navigateTo('/plans')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  loadingFeatures.value = true
  try {
    await featureStore.fetchFeatures()
    features.value = featureStore.features
  } finally {
    loadingFeatures.value = false
  }
})
</script>

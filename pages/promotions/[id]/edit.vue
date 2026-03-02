<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/promotions')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Editar Promoção</h1>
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
            <label class="font-medium">Tipo de Desconto</label>
            <Select v-model="form.discount_type" :options="discountTypes" optionLabel="label" optionValue="value" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Valor do Desconto</label>
            <InputNumber v-model="form.discount_value" :min="0" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Duração (meses)</label>
            <InputNumber v-model="form.duration_months" :min="1" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Válida de</label>
            <DatePicker v-model="form.valid_from" dateFormat="dd/mm/yy" showIcon class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Válida até</label>
            <DatePicker v-model="form.valid_until" dateFormat="dd/mm/yy" showIcon class="w-full" />
          </div>

          <div class="flex items-center gap-3">
            <Checkbox v-model="form.is_active" :binary="true" inputId="is_active" />
            <label for="is_active" class="font-medium">Ativa</label>
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/promotions')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { usePromotionStore } from '~/stores/usePromotionStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_billing' })

const route = useRoute()
const store = usePromotionStore()
const { handleError } = useApiError()
const toast = useToast()

const loading = ref(true)
const submitting = ref(false)
const translationsName = ref<Record<string, string>>({})
const translationsDescription = ref<Record<string, string>>({})

const discountTypes = [
  { label: 'Percentual', value: 'percent' },
  { label: 'Fixo (R$)', value: 'fixed' },
]

const form = reactive({
  name: '',
  description: '',
  discount_type: 'percent' as 'percent' | 'fixed',
  discount_value: 0,
  duration_months: 1,
  valid_from: null as Date | null,
  valid_until: null as Date | null,
  is_active: true,
})

const handleSubmit = async () => {
  submitting.value = true
  try {
    await store.updatePromotion(route.params.id as string, {
      name: form.name,
      description: form.description || undefined,
      discount_type: form.discount_type,
      discount_value: form.discount_value,
      duration_months: form.duration_months,
      valid_from: form.valid_from ? form.valid_from.toISOString() : undefined,
      valid_until: form.valid_until ? form.valid_until.toISOString() : undefined,
      is_active: form.is_active,
      translations: {
        name: { 'pt-BR': form.name, ...translationsName.value },
        description: { 'pt-BR': form.description, ...translationsDescription.value },
      },
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Promoção atualizada', life: 3000 })
    navigateTo('/promotions')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    await store.fetchPromotion(route.params.id as string)
    if (store.currentPromotion) {
      const p = store.currentPromotion
      form.name = p.name
      form.description = p.description || ''
      form.discount_type = p.discount_type
      form.discount_value = p.discount_value
      form.duration_months = p.duration_months
      form.valid_from = p.valid_from ? new Date(p.valid_from) : null
      form.valid_until = p.valid_until ? new Date(p.valid_until) : null
      form.is_active = p.is_active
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

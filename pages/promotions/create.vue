<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/promotions')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Nova Promoção</h1>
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
            placeholder="Nome da promoção"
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
          />

          <div class="flex flex-col gap-2">
            <label class="font-medium">Tipo de Desconto *</label>
            <Select v-model="form.discount_type" :options="discountTypes" optionLabel="label" optionValue="value" placeholder="Selecione" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Valor do Desconto *</label>
            <InputNumber v-model="form.discount_value" :min="0" :suffix="form.discount_type === 'percent' ? '%' : undefined" :mode="form.discount_type === 'fixed' ? 'currency' : 'decimal'" currency="BRL" locale="pt-BR" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Duração (meses) *</label>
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

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Criar Promoção" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/promotions')" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { usePromotionStore } from '~/stores/usePromotionStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin', middleware: 'permission', requiredPermission: 'manage_billing' })

const store = usePromotionStore()
const { handleError } = useApiError()
const toast = useToast()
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
})

const handleSubmit = async () => {
  if (!form.name || !form.discount_type || !form.discount_value || !form.duration_months) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Preencha os campos obrigatórios', life: 3000 })
    return
  }
  submitting.value = true
  try {
    await store.createPromotion({
      name: form.name,
      description: form.description || undefined,
      discount_type: form.discount_type,
      discount_value: form.discount_value,
      duration_months: form.duration_months,
      valid_from: form.valid_from ? form.valid_from.toISOString() : undefined,
      valid_until: form.valid_until ? form.valid_until.toISOString() : undefined,
      translations: {
        name: { 'pt-BR': form.name, ...translationsName.value },
        description: { 'pt-BR': form.description, ...translationsDescription.value },
      },
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Promoção criada', life: 3000 })
    navigateTo('/promotions')
  } catch (error) {
    handleError(error)
  } finally {
    submitting.value = false
  }
}
</script>

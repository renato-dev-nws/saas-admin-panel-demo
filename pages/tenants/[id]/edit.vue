<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo(`/tenants/${route.params.id}`)" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Editar Tenant</h1>
    </div>

    <SharedLoadingOverlay :visible="loading" />

    <Card v-if="!loading" class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <!-- Name -->
          <div class="flex flex-col gap-2">
            <label for="name" class="font-medium">Nome *</label>
            <InputText id="name" v-model="form.name" placeholder="Nome do tenant" class="w-full" />
          </div>

          <!-- Is Company -->
          <div class="flex items-center gap-3">
            <Checkbox v-model="form.is_company" :binary="true" inputId="is_company" />
            <label for="is_company" class="font-medium">É empresa?</label>
          </div>

          <!-- Company Name -->
          <div v-if="form.is_company" class="flex flex-col gap-2">
            <label for="company_name" class="font-medium">Nome da Empresa</label>
            <InputText id="company_name" v-model="form.company_name" placeholder="Razão social" class="w-full" />
          </div>

          <!-- Custom Domain -->
          <div class="flex flex-col gap-2">
            <label for="custom_domain" class="font-medium">Domínio Personalizado</label>
            <InputText id="custom_domain" v-model="form.custom_domain" placeholder="meusite.com.br" class="w-full" />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo(`/tenants/${route.params.id}`)" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useTenantStore } from '~/stores/useTenantStore'
import { useApiError } from '~/composables/useApiError'
import type { UpdateTenantRequest } from '~/types/tenant'

definePageMeta({
  layout: 'admin',
  middleware: 'permission',
  requiredPermission: 'manage_tenants',
})

const route = useRoute()
const toast = useToast()
const tenantStore = useTenantStore()
const { handleError } = useApiError()

const loading = ref(true)
const submitting = ref(false)

const form = reactive({
  name: '',
  is_company: false,
  company_name: '',
  custom_domain: '',
})

const tenantId = route.params.id as string

const handleSubmit = async () => {
  if (!form.name) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: 'Nome é obrigatório', life: 3000 })
    return
  }

  submitting.value = true
  try {
    const payload: UpdateTenantRequest = {
      name: form.name,
      is_company: form.is_company,
      company_name: form.is_company ? form.company_name : '',
      custom_domain: form.custom_domain || '',
    }

    await tenantStore.updateTenant(tenantId, payload)
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Tenant atualizado com sucesso', life: 3000 })
    navigateTo(`/tenants/${tenantId}`)
  } catch (err: any) {
    handleError(err)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    await tenantStore.fetchTenant(tenantId)
    const t = tenantStore.currentTenant
    if (t) {
      form.name = t.name
      form.is_company = t.is_company
      form.company_name = t.company_name || ''
      form.custom_domain = t.custom_domain || ''
    }
  } catch (err: any) {
    handleError(err)
  } finally {
    loading.value = false
  }
})
</script>

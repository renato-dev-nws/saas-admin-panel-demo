<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center gap-3">
      <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="navigateTo('/tenants')" />
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Novo Tenant</h1>
    </div>

    <Card class="shadow-sm">
      <template #content>
        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 max-w-2xl">
          <!-- Name -->
          <div class="flex flex-col gap-2">
            <label for="name" class="font-medium">Nome *</label>
            <InputText id="name" v-model="form.name" placeholder="Nome do tenant" class="w-full" />
          </div>

          <!-- Subdomain -->
          <div class="flex flex-col gap-2">
            <label for="subdomain" class="font-medium">Subdomínio *</label>
            <InputText id="subdomain" v-model="form.subdomain" placeholder="meu-tenant" class="w-full" />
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

          <!-- Plan -->
          <div class="flex flex-col gap-2">
            <label for="plan_id" class="font-medium">Plano *</label>
            <Select
              id="plan_id"
              v-model="form.plan_id"
              :options="activePlans"
              optionLabel="name"
              optionValue="id"
              placeholder="Selecione um plano"
              class="w-full"
              :loading="planStore.loading"
            />
          </div>

          <!-- Billing Cycle -->
          <div class="flex flex-col gap-2">
            <label for="billing_cycle" class="font-medium">Ciclo de Cobrança *</label>
            <Select
              id="billing_cycle"
              v-model="form.billing_cycle"
              :options="cycleOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione o ciclo"
              class="w-full"
            />
          </div>

          <!-- Promotion -->
          <div class="flex flex-col gap-2">
            <label for="promotion_id" class="font-medium">Promoção (opcional)</label>
            <Select
              id="promotion_id"
              v-model="form.promotion_id"
              :options="activePromotions"
              optionLabel="name"
              optionValue="id"
              placeholder="Nenhuma promoção"
              class="w-full"
              showClear
              :loading="promotionStore.loading"
            />
          </div>

          <Divider />

          <!-- Owner Email -->
          <div class="flex flex-col gap-2">
            <label for="owner_email" class="font-medium">Email do Proprietário (opcional)</label>
            <InputText id="owner_email" v-model="form.owner_email" type="email" placeholder="email@exemplo.com" class="w-full" />
          </div>

          <!-- Owner Full Name -->
          <div v-if="form.owner_email" class="flex flex-col gap-2">
            <label for="owner_full_name" class="font-medium">Nome Completo do Proprietário</label>
            <InputText id="owner_full_name" v-model="form.owner_full_name" placeholder="Nome completo" class="w-full" />
          </div>

          <!-- Owner Password -->
          <div v-if="form.owner_email" class="flex flex-col gap-2">
            <label for="owner_password" class="font-medium">Senha do Proprietário</label>
            <Password id="owner_password" v-model="form.owner_password" toggleMask :feedback="false" class="w-full" inputClass="w-full" />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Criar Tenant" icon="pi pi-check" :loading="submitting" />
            <Button label="Cancelar" severity="secondary" text @click="navigateTo('/tenants')" />
          </div>
        </form>
      </template>
    </Card>

    <!-- Success Dialog -->
    <Dialog v-model:visible="successDialogVisible" header="Tenant Criado com Sucesso" modal :closable="false" :style="{ width: '500px' }">
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <span class="text-sm text-surface-500">Nome</span>
          <span class="font-medium">{{ createdData?.tenant?.name || '—' }}</span>
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-sm text-surface-500">Subdomínio</span>
          <span class="font-medium">{{ createdData?.tenant?.subdomain || '—' }}</span>
        </div>
        <div v-if="createdData?.owner" class="flex flex-col gap-3 mt-2">
          <Divider />
          <span class="font-semibold text-lg">Dados do Proprietário</span>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Email</span>
            <span class="font-medium">{{ createdData.owner.email }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm text-surface-500">Nome</span>
            <span class="font-medium">{{ createdData.owner.full_name || '—' }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Ir para Tenants" icon="pi pi-arrow-right" @click="navigateTo('/tenants')" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useTenantStore } from '~/stores/useTenantStore'
import { usePlanStore } from '~/stores/usePlanStore'
import { usePromotionStore } from '~/stores/usePromotionStore'
import { useApiError } from '~/composables/useApiError'
import type { CreateTenantRequest } from '~/types/tenant'

definePageMeta({
  layout: 'admin',
  middleware: 'permission',
  requiredPermission: 'manage_tenants',
})

const toast = useToast()
const tenantStore = useTenantStore()
const planStore = usePlanStore()
const promotionStore = usePromotionStore()
const { handleError } = useApiError()

const submitting = ref(false)
const successDialogVisible = ref(false)
const createdData = ref<any>(null)

const form = reactive<CreateTenantRequest>({
  name: '',
  subdomain: '',
  is_company: false,
  company_name: '',
  plan_id: '',
  billing_cycle: '',
  promotion_id: '',
  owner_email: '',
  owner_full_name: '',
  owner_password: '',
})

const cycleOptions = [
  { label: 'Mensal', value: 'monthly' },
  { label: 'Trimestral', value: 'quarterly' },
  { label: 'Semestral', value: 'semiannual' },
  { label: 'Anual', value: 'annual' },
]

const activePlans = computed(() => planStore.plans.filter((p) => p.is_active))
const activePromotions = computed(() => promotionStore.promotions.filter((p) => p.is_active))

const handleSubmit = async () => {
  if (!form.name || !form.subdomain || !form.plan_id || !form.billing_cycle) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: 'Preencha os campos obrigatórios', life: 3000 })
    return
  }

  submitting.value = true
  try {
    const payload: CreateTenantRequest = {
      name: form.name,
      subdomain: form.subdomain,
      is_company: form.is_company,
      plan_id: form.plan_id,
      billing_cycle: form.billing_cycle,
    }

    if (form.is_company && form.company_name) {
      payload.company_name = form.company_name
    }
    if (form.promotion_id) {
      payload.promotion_id = form.promotion_id
    }
    if (form.owner_email) {
      payload.owner_email = form.owner_email
      if (form.owner_full_name) payload.owner_full_name = form.owner_full_name
      if (form.owner_password) payload.owner_password = form.owner_password
    }

    const result = await tenantStore.createTenant(payload)
    createdData.value = result
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Tenant criado com sucesso', life: 3000 })
    successDialogVisible.value = true
  } catch (err: any) {
    handleError(err)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await Promise.allSettled([planStore.fetchPlans(), promotionStore.fetchPromotions()])
})
</script>

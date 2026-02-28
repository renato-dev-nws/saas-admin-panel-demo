<template>
  <NuxtLayout name="auth">
    <Card class="shadow-lg">
      <template #content>
        <form @submit.prevent="handleLogin" class="flex flex-col gap-4 p-2">
          <h2 class="text-xl font-semibold text-center text-surface-900 dark:text-surface-0 mb-2">Entrar</h2>

          <div class="flex flex-col gap-1">
            <label for="email" class="text-sm font-medium text-surface-700 dark:text-surface-200">Email</label>
            <InputText
              id="email"
              v-model="form.email"
              type="email"
              placeholder="admin@saas.com"
              :invalid="!!errors.email"
              class="w-full"
            />
            <small v-if="errors.email" class="text-red-500">{{ errors.email }}</small>
          </div>

          <div class="flex flex-col gap-1">
            <label for="password" class="text-sm font-medium text-surface-700 dark:text-surface-200">Senha</label>
            <Password
              id="password"
              v-model="form.password"
              :feedback="false"
              toggleMask
              :invalid="!!errors.password"
              inputClass="w-full"
              class="w-full"
            />
            <small v-if="errors.password" class="text-red-500">{{ errors.password }}</small>
          </div>

          <Button
            type="submit"
            label="Entrar"
            icon="pi pi-sign-in"
            :loading="loading"
            class="w-full mt-2"
          />
        </form>
      </template>
    </Card>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAuthStore } from '~/stores/useAuthStore'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: false })

const auth = useAuthStore()
const { handleError } = useApiError()
const toast = useToast()

const form = reactive({
  email: '',
  password: '',
})

const errors = reactive({
  email: '',
  password: '',
})

const loading = ref(false)

const validate = () => {
  errors.email = ''
  errors.password = ''
  let valid = true

  if (!form.email) {
    errors.email = 'Email é obrigatório'
    valid = false
  }
  if (!form.password) {
    errors.password = 'Senha é obrigatória'
    valid = false
  }
  return valid
}

const handleLogin = async () => {
  if (!validate()) return

  loading.value = true
  try {
    await auth.login(form.email, form.password)
    toast.add({ severity: 'success', summary: 'Bem-vindo!', detail: `Olá, ${auth.adminName}`, life: 3000 })
    navigateTo('/dashboard')
  } catch (error: any) {
    handleError(error)
  } finally {
    loading.value = false
  }
}
</script>

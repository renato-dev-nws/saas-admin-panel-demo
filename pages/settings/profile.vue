<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Meu Perfil</h1>

    <SharedLoadingOverlay :visible="loading" />

    <!-- Profile Form -->
    <Card v-if="!loading" class="shadow-sm">
      <template #title>Informações do Perfil</template>
      <template #content>
        <form @submit.prevent="handleSaveProfile" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Nome Completo</label>
            <InputText v-model="profileForm.full_name" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Cargo</label>
            <InputText v-model="profileForm.title" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Bio</label>
            <Textarea v-model="profileForm.bio" rows="3" class="w-full" />
          </div>

          <!-- Social links key-value editor -->
          <div class="flex flex-col gap-2">
            <label class="font-medium">Links Sociais</label>
            <div v-for="(link, idx) in socialLinks" :key="idx" class="flex gap-2 items-center">
              <InputText v-model="link.key" placeholder="Ex: github" class="w-1/3" />
              <InputText v-model="link.value" placeholder="https://..." class="flex-1" />
              <Button icon="pi pi-times" text rounded severity="danger" size="small" @click="socialLinks.splice(idx, 1)" />
            </div>
            <Button label="Adicionar Link" icon="pi pi-plus" text size="small" class="self-start" @click="socialLinks.push({ key: '', value: '' })" />
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Salvar Perfil" icon="pi pi-check" :loading="savingProfile" />
          </div>
        </form>
      </template>
    </Card>

    <!-- Change Password Form -->
    <Card v-if="!loading" class="shadow-sm">
      <template #title>Alterar Senha</template>
      <template #content>
        <form @submit.prevent="handleChangePassword" class="flex flex-col gap-5 max-w-2xl">
          <div class="flex flex-col gap-2">
            <label class="font-medium">Senha Atual *</label>
            <Password v-model="passwordForm.current_password" :feedback="false" toggleMask inputClass="w-full" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Nova Senha *</label>
            <Password v-model="passwordForm.new_password" :feedback="true" toggleMask inputClass="w-full" class="w-full" />
          </div>

          <div class="flex flex-col gap-2">
            <label class="font-medium">Confirmar Nova Senha *</label>
            <Password v-model="passwordForm.confirm_password" :feedback="false" toggleMask inputClass="w-full" class="w-full" />
            <small v-if="passwordMismatch" class="text-red-500">As senhas não coincidem</small>
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" label="Alterar Senha" icon="pi pi-lock" :loading="savingPassword" severity="warn" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { adminApi } from '~/services/adminApi'
import { useApiError } from '~/composables/useApiError'
import { useToast } from 'primevue/usetoast'

definePageMeta({ layout: 'admin' })

const { handleError } = useApiError()
const toast = useToast()

const loading = ref(true)
const savingProfile = ref(false)
const savingPassword = ref(false)

const profileForm = reactive({
  full_name: '',
  title: '',
  bio: '',
})

const socialLinks = ref<{ key: string; value: string }[]>([])

const passwordForm = reactive({
  current_password: '',
  new_password: '',
  confirm_password: '',
})

const passwordMismatch = computed(() =>
  passwordForm.confirm_password.length > 0 && passwordForm.new_password !== passwordForm.confirm_password
)

const handleSaveProfile = async () => {
  savingProfile.value = true
  try {
    const social_links: Record<string, string> = {}
    socialLinks.value.forEach(l => {
      if (l.key && l.value) social_links[l.key] = l.value
    })
    await adminApi.updateMyProfile({
      full_name: profileForm.full_name || undefined,
      title: profileForm.title || undefined,
      bio: profileForm.bio || undefined,
      social_links,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Perfil atualizado', life: 3000 })
  } catch (error) {
    handleError(error)
  } finally {
    savingProfile.value = false
  }
}

const handleChangePassword = async () => {
  if (!passwordForm.current_password || !passwordForm.new_password) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Preencha todos os campos', life: 3000 })
    return
  }
  if (passwordForm.new_password.length < 6) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Nova senha deve ter no mínimo 6 caracteres', life: 3000 })
    return
  }
  if (passwordForm.new_password !== passwordForm.confirm_password) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'As senhas não coincidem', life: 3000 })
    return
  }
  savingPassword.value = true
  try {
    await adminApi.changePassword({
      current_password: passwordForm.current_password,
      new_password: passwordForm.new_password,
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Senha alterada com sucesso', life: 3000 })
    passwordForm.current_password = ''
    passwordForm.new_password = ''
    passwordForm.confirm_password = ''
  } catch (error) {
    handleError(error)
  } finally {
    savingPassword.value = false
  }
}

onMounted(async () => {
  try {
    const profile = await adminApi.getMyProfile()
    profileForm.full_name = profile.full_name || ''
    profileForm.title = profile.title || ''
    profileForm.bio = profile.bio || ''
    if (profile.social_links && typeof profile.social_links === 'object') {
      socialLinks.value = Object.entries(profile.social_links).map(([key, value]) => ({
        key,
        value: value as string,
      }))
    }
  } catch (error) {
    handleError(error)
  } finally {
    loading.value = false
  }
})
</script>

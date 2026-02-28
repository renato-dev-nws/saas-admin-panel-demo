import { useToast } from 'primevue/usetoast'

export function useApiError() {
  const toast = useToast()

  const handleError = (error: any) => {
    const data = error?.data || error?.response?._data
    if (!data) {
      toast.add({ severity: 'error', summary: 'Erro', detail: 'Erro desconhecido', life: 5000 })
      return
    }

    if (typeof data.error === 'string') {
      const messages: Record<string, string> = {
        permission_denied: 'Você não tem permissão para esta ação',
        invalid_credentials: 'Credenciais inválidas',
        account_inactive: 'Conta desativada',
        email_already_exists: 'Este email já está em uso',
        tenant_already_exists: 'Tenant com este subdomínio já existe',
        role_already_exists: 'Role com este slug já existe',
        feature_already_exists: 'Feature com este slug/code já existe',
        plan_not_found: 'Plano não encontrado',
        invalid_current_password: 'Senha atual incorreta',
      }
      toast.add({
        severity: 'error',
        summary: 'Erro',
        detail: messages[data.error] || data.error,
        life: 5000,
      })
    } else if (typeof data.error === 'object') {
      Object.values(data.error).forEach((msg) => {
        toast.add({ severity: 'warn', summary: 'Validação', detail: msg as string, life: 5000 })
      })
    }
  }

  return { handleError }
}

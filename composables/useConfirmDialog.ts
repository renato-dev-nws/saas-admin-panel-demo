import { useConfirm } from 'primevue/useconfirm'

export function useConfirmDialog() {
  const confirm = useConfirm()

  const confirmDelete = (message: string, onAccept: () => void) => {
    confirm.require({
      message,
      header: 'Confirmação',
      icon: 'pi pi-exclamation-triangle',
      acceptClass: 'p-button-danger',
      acceptLabel: 'Sim, remover',
      rejectLabel: 'Cancelar',
      accept: onAccept,
    })
  }

  const confirmAction = (message: string, onAccept: () => void) => {
    confirm.require({
      message,
      header: 'Confirmação',
      icon: 'pi pi-question-circle',
      acceptLabel: 'Confirmar',
      rejectLabel: 'Cancelar',
      accept: onAccept,
    })
  }

  return { confirmDelete, confirmAction }
}

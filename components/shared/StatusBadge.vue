<template>
  <Tag :severity="severityMap[status] || 'info'" :value="labelMap[status] || status" />
</template>

<script setup lang="ts">
const props = defineProps<{
  status: string
}>()

const severityMap: Record<string, string> = {
  active: 'success',
  inactive: 'warn',
  suspended: 'warn',
  cancelled: 'danger',
}

const labelMap: Record<string, string> = {
  active: 'Ativo',
  inactive: 'Inativo',
  suspended: 'Suspenso',
  cancelled: 'Cancelado',
}
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 text-surface-400">
    <i :class="icon" class="text-4xl mb-3"></i>
    <p class="text-lg font-medium">{{ message }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ message?: string; icon?: string }>(), {
  message: 'Nenhum registro encontrado',
  icon: 'pi pi-inbox',
})
</script>

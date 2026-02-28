<template>
  <div v-if="visible" class="flex items-center justify-center py-8">
    <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean
}>()
</script>

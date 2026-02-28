<template>
  <div class="min-h-screen bg-surface-100 dark:bg-surface-900 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="flex items-center justify-center gap-2 mb-2">
          <i class="pi pi-box text-primary text-3xl"></i>
          <span class="text-2xl font-bold text-surface-900 dark:text-surface-0">SaaS Admin</span>
        </div>
        <p class="text-surface-500">Painel Administrativo</p>
      </div>
      <slot />
    </div>
  </div>
</template>

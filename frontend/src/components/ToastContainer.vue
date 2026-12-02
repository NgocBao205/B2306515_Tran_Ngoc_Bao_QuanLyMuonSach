<template>
  <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
    <div
      v-for="item in toastState.items"
      :key="item.id"
      class="rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg transition-all"
      :class="item.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'"
    >
      {{ item.message }}
    </div>
  </div>
</template>

<script setup>
import { toastState } from '../utils/toast';
</script>

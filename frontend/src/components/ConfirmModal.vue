<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
      <h3 class="text-lg font-bold text-slate-800">{{ title }}</h3>
      <p v-if="message" class="mt-2 text-sm text-slate-600">{{ message }}</p>

      <div v-if="withInput" class="mt-4">
        <label class="block text-xs font-medium text-slate-700">{{ inputLabel }}</label>
        <input
          v-model="inputValue"
          type="text"
          :placeholder="inputPlaceholder"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button
          type="button"
          class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          @click="$emit('cancel')"
        >
          Hủy
        </button>
        <button
          type="button"
          class="rounded-lg px-4 py-2 text-sm font-medium text-white"
          :class="danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'"
          @click="$emit('confirm', inputValue)"
        >
          {{ confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  show: Boolean,
  title: { type: String, default: 'Xác nhận' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Xác nhận' },
  danger: { type: Boolean, default: false },
  withInput: { type: Boolean, default: false },
  inputLabel: { type: String, default: '' },
  inputPlaceholder: { type: String, default: '' }
});

defineEmits(['confirm', 'cancel']);

const inputValue = ref('');
watch(
  () => props.show,
  (val) => {
    if (val) inputValue.value = '';
  }
);
</script>

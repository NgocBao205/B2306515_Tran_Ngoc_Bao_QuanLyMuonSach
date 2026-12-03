<template>
  <span
    class="inline-flex items-center justify-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
    :class="badgeConfig.class"
  >
    {{ badgeConfig.label }}
  </span>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  status: { type: String, required: true }
});

const STATUS_MAP = {
  ChoDuyet: { label: 'Chờ duyệt', class: 'bg-amber-100 text-amber-800' },
  DaDuyet: { label: 'Đã duyệt', class: 'bg-blue-100 text-blue-800' },
  DangMuon: { label: 'Đang mượn', class: 'bg-indigo-100 text-indigo-800' },
  QuaHan: { label: 'Quá hạn', class: 'bg-red-100 text-red-800' },
  DaTra: { label: 'Đã trả', class: 'bg-emerald-100 text-emerald-800' },
  TraTre: { label: 'Trả trễ', class: 'bg-orange-100 text-orange-800' },
  HuHong: { label: 'Hư hỏng', class: 'bg-rose-100 text-rose-800' },
  MatSach: { label: 'Mất sách', class: 'bg-red-200 text-red-900' },
  TuChoi: { label: 'Từ chối', class: 'bg-slate-200 text-slate-700' },
  DaHuy: { label: 'Đã hủy', class: 'bg-gray-100 text-gray-600' }
};

const badgeConfig = computed(() => {
  return STATUS_MAP[props.status] || { label: props.status, class: 'bg-gray-100 text-gray-800' };
});
</script>

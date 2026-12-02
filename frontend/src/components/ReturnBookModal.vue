<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
      <h3 class="text-lg font-bold text-slate-800">Nghiệm thu trả sách</h3>
      <p class="mt-1 text-sm text-slate-500">
        Đầu sách: <span class="font-medium text-slate-700">{{ borrow?.MaSach?.TenSach }}</span>
        ({{ borrow?.MaBanSao }})
      </p>

      <form class="mt-4 space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="block text-sm font-medium text-slate-700">Tình trạng vật lý khi trả</label>
          <select
            v-model="tinhTrang"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="nguyenVen">Nguyên vẹn (Bình thường)</option>
            <option value="rachNhe">Rách nhẹ (Phạt 20% giá bìa, chuyển Bảo trì)</option>
            <option value="huHongNang">Hư hỏng nặng (Phạt 100% giá bìa, ngừng lưu thông)</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Ghi chú / Mô tả sự cố</label>
          <textarea
            v-model="moTa"
            rows="3"
            placeholder="Nhập ghi chú tình trạng sách (nếu có)..."
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          ></textarea>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            @click="$emit('close')"
          >
            Hủy
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {{ submitting ? 'Đang xử lý...' : 'Xác nhận trả sách' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  show: Boolean,
  borrow: Object,
  submitting: Boolean
});

const emit = defineEmits(['close', 'confirm']);

const tinhTrang = ref('nguyenVen');
const moTa = ref('');

watch(
  () => props.show,
  (val) => {
    if (val) {
      tinhTrang.value = 'nguyenVen';
      moTa.value = '';
    }
  }
);

const handleSubmit = () => {
  emit('confirm', {
    id: props.borrow._id,
    tinhTrang: tinhTrang.value,
    moTa: moTa.value
  });
};
</script>

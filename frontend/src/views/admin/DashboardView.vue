<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-slate-800">Tổng quan Thư viện</h1>

    <!-- frontend/src/views/admin/DashboardView.vue (Phần 4 thẻ tổng quan) -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <router-link
        to="/admin/books"
        class="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
      >
        <p class="text-xs font-medium uppercase text-slate-500">Tổng đầu sách</p>
        <p class="mt-2 text-3xl font-bold text-indigo-600">{{ stats.totalBooks }}</p>
      </router-link>

      <router-link
        :to="{ path: '/admin/borrows', query: { trangThai: 'ChoDuyet' } }"
        class="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
      >
        <p class="text-xs font-medium uppercase text-slate-500">Phiếu chờ duyệt</p>
        <p class="mt-2 text-3xl font-bold text-amber-600">{{ stats.counts.ChoDuyet }}</p>
      </router-link>

      <router-link
        :to="{ path: '/admin/borrows', query: { trangThai: 'DangMuon' } }"
        class="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
      >
        <p class="text-xs font-medium uppercase text-slate-500">Đang cho mượn</p>
        <p class="mt-2 text-3xl font-bold text-blue-600">{{ stats.counts.DangMuon }}</p>
      </router-link>

      <router-link
        :to="{ path: '/admin/borrows', query: { trangThai: 'QuaHan' } }"
        class="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
      >
        <p class="text-xs font-medium uppercase text-slate-500">Phiếu quá hạn</p>
        <p class="mt-2 text-3xl font-bold text-rose-600">{{ stats.counts.QuaHan }}</p>
      </router-link>
    </div>

    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 class="text-lg font-bold text-slate-800">Phân bổ tình trạng kho sách</h2>
      <div class="mt-4 space-y-3">
        <div v-for="bar in inventoryBars" :key="bar.label" class="space-y-1">
          <div class="flex justify-between text-xs font-medium text-slate-600">
            <span>{{ bar.label }}</span>
            <span>{{ bar.count }} bản sao</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              class="h-full rounded-full transition-all"
              :class="bar.color"
              :style="{ width: `${totalCopies ? Math.round((bar.count / totalCopies) * 100) : 0}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 class="text-lg font-bold text-slate-800">Cảnh báo phiếu quá hạn</h2>
      <div v-if="stats.overdueBorrows.length === 0" class="mt-3 text-sm text-slate-500">
        Không có phiếu mượn nào đang quá hạn.
      </div>
      <div v-else class="mt-3 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th class="py-2 pr-4">Độc giả</th>
              <th class="py-2 pr-4">Sách</th>
              <th class="py-2 pr-4">Bản sao</th>
              <th class="py-2">Hạn trả</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="b in stats.overdueBorrows" :key="b._id">
              <td class="py-2.5 pr-4 font-medium">{{ b.MaDocGia?.HoLot }} {{ b.MaDocGia?.Ten }}</td>
              <td class="py-2.5 pr-4">{{ b.MaSach?.TenSach }}</td>
              <td class="py-2.5 pr-4 font-mono text-xs">{{ b.MaBanSao }}</td>
              <td class="py-2.5 text-rose-600 font-medium">{{ formatDate(b.HanTra) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axiosClient from '../../api/axiosClient';

const stats = ref({
  totalBooks: 0,
  counts: { ChoDuyet: 0, DaDuyet: 0, DangMuon: 0, QuaHan: 0 },
  inventoryStats: { SanSang: 0, DaDatCho: 0, DangMuon: 0, BaoTri: 0, NgungLuuThong: 0 },
  overdueBorrows: []
});

const totalCopies = computed(() => {
  const s = stats.value.inventoryStats || {};
  return (s.SanSang || 0) + (s.DaDatCho || 0) + (s.DangMuon || 0) + (s.BaoTri || 0) + (s.NgungLuuThong || 0);
});

const inventoryBars = computed(() => {
  const s = stats.value.inventoryStats || {};
  return [
    { label: 'Sẵn sàng', count: s.SanSang || 0, color: 'bg-emerald-500' },
    { label: 'Đã đặt chỗ', count: s.DaDatCho || 0, color: 'bg-blue-500' },
    { label: 'Đang mượn', count: s.DangMuon || 0, color: 'bg-indigo-500' },
    { label: 'Bảo trì', count: s.BaoTri || 0, color: 'bg-amber-500' },
    { label: 'Ngừng lưu thông', count: s.NgungLuuThong || 0, color: 'bg-rose-500' }
  ];
});

const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-');

onMounted(async () => {
  stats.value = await axiosClient.get('/thong-ke/tong-quan');
});
</script>

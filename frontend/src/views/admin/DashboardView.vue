<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-slate-800">Tổng quan Thư viện</h1>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
        <p class="text-xs font-medium uppercase text-slate-500">Tổng đầu sách</p>
        <p class="mt-2 text-3xl font-bold text-indigo-600">{{ stats.totalBooks }}</p>
      </div>
      <div class="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
        <p class="text-xs font-medium uppercase text-slate-500">Phiếu chờ duyệt</p>
        <p class="mt-2 text-3xl font-bold text-amber-600">{{ stats.counts.ChoDuyet }}</p>
      </div>
      <div class="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
        <p class="text-xs font-medium uppercase text-slate-500">Đang cho mượn</p>
        <p class="mt-2 text-3xl font-bold text-blue-600">{{ stats.counts.DangMuon }}</p>
      </div>
      <div class="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
        <p class="text-xs font-medium uppercase text-slate-500">Phiếu quá hạn</p>
        <p class="mt-2 text-3xl font-bold text-rose-600">{{ stats.counts.QuaHan }}</p>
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
import { ref, onMounted } from 'vue';
import axiosClient from '../../api/axiosClient';

const stats = ref({
  totalBooks: 0,
  counts: { ChoDuyet: 0, DaDuyet: 0, DangMuon: 0, QuaHan: 0 },
  overdueBorrows: []
});

const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-');

onMounted(async () => {
  stats.value = await axiosClient.get('/thong-ke/tong-quan');
});
</script>

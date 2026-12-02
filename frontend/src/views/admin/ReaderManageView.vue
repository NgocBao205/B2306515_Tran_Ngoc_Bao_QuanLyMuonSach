<template>
  <div class="space-y-5">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <h1 class="text-2xl font-bold text-slate-800">Quản lý Độc giả</h1>
      <input
        v-model="search"
        type="text"
        placeholder="Tìm theo mã, tên, SĐT..."
        class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-64"
        @keyup.enter="loadReaders"
      />
    </div>

    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">Mã ĐG</th>
            <th class="px-4 py-3">Họ và tên</th>
            <th class="px-4 py-3">Điện thoại</th>
            <th class="px-4 py-3">Đang mượn</th>
            <th class="px-4 py-3">Nợ phạt</th>
            <th class="px-4 py-3">Trạng thái</th>
            <th class="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="r in readers" :key="r._id">
            <td class="px-4 py-3 font-mono text-xs">{{ r.MaDocGia }}</td>
            <td class="px-4 py-3 font-medium">{{ r.HoLot }} {{ r.Ten }}</td>
            <td class="px-4 py-3">{{ r.DienThoai }}</td>
            <td class="px-4 py-3">{{ r.SoSachDangMuon }}/3</td>
            <td class="px-4 py-3 text-rose-600 font-medium">{{ formatCurrency(r.TongNoPhat) }}</td>
            <td class="px-4 py-3">
              <span
                class="rounded-full px-2.5 py-0.5 text-xs font-medium"
                :class="
                  r.TrangThaiTaiKhoan === 'HoatDong'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                "
              >
                {{ labelOf(TRANG_THAI_TAI_KHOAN_LABELS, r.TrangThaiTaiKhoan) }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <button
                v-if="r.TrangThaiTaiKhoan === 'BiKhoa'"
                class="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                @click="toggleStatus(r._id, 'HoatDong')"
              >
                Mở khóa
              </button>
              <button
                v-else
                class="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700"
                @click="toggleStatus(r._id, 'BiKhoa')"
              >
                Khóa TK
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axiosClient from '../../api/axiosClient';
import { TRANG_THAI_TAI_KHOAN_LABELS, labelOf } from '../../utils/labels';

const readers = ref([]);
const search = ref('');

const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const loadReaders = async () => {
  readers.value = await axiosClient.get('/docgia', {
    params: { search: search.value || undefined }
  });
};

const toggleStatus = async (id, TrangThaiTaiKhoan) => {
  await axiosClient.put(`/docgia/${id}/trang-thai`, { TrangThaiTaiKhoan });
  await loadReaders();
};

onMounted(loadReaders);
</script>

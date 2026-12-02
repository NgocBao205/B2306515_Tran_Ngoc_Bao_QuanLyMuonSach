<template>
  <div class="space-y-5">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <h1 class="text-2xl font-bold text-slate-800">Quản lý Mượn / Trả sách</h1>
      <select
        v-model="filterStatus"
        class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        @change="loadBorrows"
      >
        <option value="">Tất cả trạng thái</option>
        <option value="ChoDuyet">Chờ duyệt</option>
        <option value="DaDuyet">Đã duyệt</option>
        <option value="DangMuon">Đang mượn</option>
        <option value="QuaHan">Quá hạn</option>
        <option value="DaTra">Đã trả</option>
        <option value="TraTre">Trả trễ</option>
        <option value="HuHong">Hư hỏng</option>
        <option value="MatSach">Mất sách</option>
      </select>
    </div>

    <p v-if="feedback" class="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">{{ feedback }}</p>

    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">Độc giả</th>
            <th class="px-4 py-3">Sách / Bản sao</th>
            <th class="px-4 py-3">Trạng thái</th>
            <th class="px-4 py-3">Hạn trả</th>
            <th class="px-4 py-3">Phạt</th>
            <th class="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="item in borrowStore.allBorrows" :key="item._id">
            <td class="px-4 py-3">
              <div class="font-medium text-slate-800">
                {{ item.MaDocGia?.HoLot }} {{ item.MaDocGia?.Ten }}
              </div>
              <div class="text-xs text-slate-500">{{ item.MaDocGia?.DienThoai }}</div>
            </td>
            <td class="px-4 py-3">
              <div class="font-medium text-slate-800">{{ item.MaSach?.TenSach }}</div>
              <div class="text-xs font-mono text-slate-500">{{ item.MaBanSao || 'Chưa gán' }}</div>
            </td>
            <td class="px-4 py-3">
              <StatusBadge :status="item.TrangThai" />
            </td>
            <td class="px-4 py-3 text-xs text-slate-600">{{ formatDate(item.HanTra) }}</td>
            <td class="px-4 py-3 text-xs">
              <span v-if="item.SuCo?.TienPhat > 0" class="font-semibold text-rose-600">
                {{ formatCurrency(item.SuCo.TienPhat) }}
                ({{ item.SuCo.DaThanhToanPhat ? 'Đã thu' : 'Chưa thu' }})
              </span>
              <span v-else class="text-slate-400">-</span>
            </td>
            <td class="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
              <button
                v-if="item.TrangThai === 'ChoDuyet'"
                class="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
                @click="action(() => borrowStore.approveBorrow(item._id))"
              >
                Duyệt
              </button>
              <button
                v-if="item.TrangThai === 'ChoDuyet'"
                class="rounded bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300"
                @click="handleReject(item._id)"
              >
                Từ chối
              </button>
              <button
                v-if="item.TrangThai === 'DaDuyet'"
                class="rounded bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                @click="action(() => borrowStore.handOverBook(item._id))"
              >
                Giao sách
              </button>
              <button
                v-if="['DangMuon', 'QuaHan'].includes(item.TrangThai)"
                class="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                @click="openReturnModal(item)"
              >
                Trả sách
              </button>
              <button
                v-if="['DangMuon', 'QuaHan'].includes(item.TrangThai)"
                class="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700"
                @click="handleReportLost(item._id)"
              >
                Báo mất
              </button>
              <button
                v-if="item.SuCo?.TienPhat > 0 && !item.SuCo?.DaThanhToanPhat"
                class="rounded bg-amber-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-600"
                @click="action(() => borrowStore.payFine(item._id))"
              >
                Thu phạt
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ReturnBookModal
      :show="showModal"
      :borrow="selectedBorrow"
      :submitting="submitting"
      @close="showModal = false"
      @confirm="handleReturnConfirm"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useBorrowStore } from '../../stores/borrowStore';
import StatusBadge from '../../components/StatusBadge.vue';
import ReturnBookModal from '../../components/ReturnBookModal.vue';

const borrowStore = useBorrowStore();
const filterStatus = ref('');
const feedback = ref('');
const showModal = ref(false);
const selectedBorrow = ref(null);
const submitting = ref(false);

const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-');
const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const loadBorrows = () => {
  borrowStore.fetchAllBorrows({ trangThai: filterStatus.value || undefined });
};

const action = async (fn) => {
  try {
    const res = await fn();
    feedback.value = res.message;
    loadBorrows();
  } catch (err) {
    feedback.value = err.message || 'Thao tác thất bại.';
  }
};

const handleReject = async (id) => {
  const lyDo = window.prompt('Nhập lý do từ chối phiếu mượn (có thể bỏ trống):') ?? null;
  if (lyDo === null) return;
  await action(() => borrowStore.rejectBorrow(id, lyDo));
};

const handleReportLost = async (id) => {
  if (!confirm('Xác nhận lập biên bản mất sách (phạt 120% giá bìa)?')) return;
  await action(() => borrowStore.reportLost(id, 'Thủ thư lập biên bản mất sách tại quầy.'));
};

const openReturnModal = (item) => {
  selectedBorrow.value = item;
  showModal.value = true;
};

const handleReturnConfirm = async ({ id, tinhTrang, moTa }) => {
  submitting.value = true;
  try {
    const res = await borrowStore.returnBook(id, { tinhTrang, moTa });
    feedback.value = res.message;
    showModal.value = false;
    loadBorrows();
  } catch (err) {
    feedback.value = err.message || 'Lỗi nghiệm thu trả sách.';
  } finally {
    submitting.value = false;
  }
};

onMounted(loadBorrows);
</script>

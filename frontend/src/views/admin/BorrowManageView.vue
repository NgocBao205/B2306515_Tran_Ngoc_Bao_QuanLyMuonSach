<template>
  <div class="space-y-5">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <h1 class="text-2xl font-bold text-slate-800">Quản lý Mượn / Trả sách</h1>
      <div class="flex items-center gap-2">
        <button
          class="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          @click="openWalkInModal"
        >
          + Tạo phiếu mượn tại quầy
        </button>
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
    </div>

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
          <tr v-if="borrowStore.loading">
            <td colspan="6" class="py-8 text-center text-slate-500">Đang tải dữ liệu...</td>
          </tr>
          <tr v-else-if="borrowStore.allBorrows.length === 0">
            <td colspan="6" class="py-8 text-center text-slate-500">Không có phiếu mượn nào phù hợp.</td>
          </tr>
          <tr v-else v-for="item in borrowStore.allBorrows" :key="item._id">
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

    <ConfirmModal
      :show="confirmModal.show"
      :title="confirmModal.title"
      :message="confirmModal.message"
      :confirm-text="confirmModal.confirmText"
      :danger="confirmModal.danger"
      :with-input="confirmModal.withInput"
      :input-label="confirmModal.inputLabel"
      input-placeholder="Nhập lý do (tùy chọn)..."
      @cancel="confirmModal.show = false"
      @confirm="handleConfirmModal"
    />

    <!-- MODAL MƯỢN TẠI QUẦY -->
    <div v-if="walkIn.show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h3 class="text-lg font-bold text-slate-800">Tạo phiếu mượn trực tiếp tại quầy</h3>
        <form class="mt-4 space-y-4" @submit.prevent="handleWalkInSubmit">
          <div>
            <label class="block text-xs font-medium text-slate-700">Độc giả</label>
            <select v-model="walkIn.maDocGia" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">-- Chọn độc giả --</option>
              <option v-for="r in walkIn.readers" :key="r._id" :value="r._id">
                {{ r.MaDocGia }} - {{ r.HoLot }} {{ r.Ten }} ({{ r.DienThoai }})
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700">Đầu sách</label>
            <select v-model="walkIn.maSach" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">-- Chọn đầu sách --</option>
              <option v-for="b in walkIn.books" :key="b._id" :value="b._id" :disabled="b.SoQuyenKhaDung <= 0">
                {{ b.MaSach }} - {{ b.TenSach }} (Còn {{ b.SoQuyenKhaDung }})
              </option>
            </select>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm" @click="walkIn.show = false">Hủy</button>
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
              Xác nhận giao sách
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useBorrowStore } from '../../stores/borrowStore';
import axiosClient from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge.vue';
import ReturnBookModal from '../../components/ReturnBookModal.vue';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { showToast } from '../../utils/toast';

const borrowStore = useBorrowStore();
const filterStatus = ref('');
const showModal = ref(false);
const selectedBorrow = ref(null);
const submitting = ref(false);

const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-');
const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const loadBorrows = () => {
  borrowStore.fetchAllBorrows({ trangThai: filterStatus.value || undefined });
};

const confirmModal = reactive({
  show: false,
  type: '',
  targetId: null,
  title: '',
  message: '',
  confirmText: 'Xác nhận',
  danger: false,
  withInput: false,
  inputLabel: ''
});

const action = async (fn) => {
  try {
    const res = await fn();
    showToast(res.message);
    loadBorrows();
  } catch (err) {
    showToast(err.message || 'Thao tác thất bại.', 'error');
  }
};

const handleReject = (id) => {
  Object.assign(confirmModal, {
    show: true,
    type: 'reject',
    targetId: id,
    title: 'Từ chối phiếu mượn',
    message: 'Vui lòng nhập lý do từ chối để thông báo cho độc giả.',
    confirmText: 'Từ chối',
    danger: true,
    withInput: true,
    inputLabel: 'Lý do từ chối'
  });
};

const handleReportLost = (id) => {
  Object.assign(confirmModal, {
    show: true,
    type: 'lost',
    targetId: id,
    title: 'Lập biên bản mất sách',
    message: 'Hệ thống sẽ ghi nhận mất sách và tính phí bồi thường 120% giá bìa.',
    confirmText: 'Xác nhận mất sách',
    danger: true,
    withInput: false,
    inputLabel: ''
  });
};

const handleConfirmModal = async (inputVal) => {
  confirmModal.show = false;
  if (confirmModal.type === 'reject') {
    await action(() => borrowStore.rejectBorrow(confirmModal.targetId, inputVal || ''));
  } else if (confirmModal.type === 'lost') {
    await action(() => borrowStore.reportLost(confirmModal.targetId, 'Thủ thư lập biên bản mất sách tại quầy.'));
  }
};

const walkIn = reactive({
  show: false,
  maDocGia: '',
  maSach: '',
  readers: [],
  books: []
});

const openWalkInModal = async () => {
  walkIn.maDocGia = '';
  walkIn.maSach = '';
  walkIn.show = true;
  const [readersRes, booksRes] = await Promise.all([
    axiosClient.get('/docgia'),
    axiosClient.get('/sach', { params: { limit: 100 } })
  ]);
  walkIn.readers = readersRes;
  walkIn.books = booksRes.items || [];
};

const handleWalkInSubmit = async () => {
  try {
    const res = await axiosClient.post('/muonsach/muon-truc-tiep', {
      maDocGia: walkIn.maDocGia,
      maSach: walkIn.maSach
    });
    showToast(res.message);
    walkIn.show = false;
    loadBorrows();
  } catch (err) {
    showToast(err.message || 'Không thể tạo phiếu mượn tại quầy.', 'error');
  }
};

const openReturnModal = (item) => {
  selectedBorrow.value = item;
  showModal.value = true;
};

const handleReturnConfirm = async ({ id, tinhTrang, moTa }) => {
  submitting.value = true;
  try {
    const res = await borrowStore.returnBook(id, { tinhTrang, moTa });
    showToast(res.message);
    showModal.value = false;
    loadBorrows();
  } catch (err) {
    showToast(err.message || 'Lỗi nghiệm thu trả sách.', 'error');
  } finally {
    submitting.value = false;
  }
};

onMounted(loadBorrows);
</script>

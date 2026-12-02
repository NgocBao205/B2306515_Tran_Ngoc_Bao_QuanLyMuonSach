<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Phiếu mượn của tôi</h1>
        <p class="text-sm text-slate-500">Theo dõi trạng thái mượn, gia hạn sách và công nợ phạt.</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <div
          class="rounded-xl border px-4 py-2 text-sm"
          :class="
            (auth.user?.SoSachDangMuon || 0) >= 3
              ? 'border-amber-200 bg-amber-50 text-amber-700'
              : 'border-slate-200 bg-white text-slate-700'
          "
        >
          Đang mượn / Đặt chỗ:
          <strong>{{ auth.user?.SoSachDangMuon || 0 }}/3 cuốn</strong>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
          Tổng nợ phạt:
          <strong :class="(auth.user?.TongNoPhat || 0) > 0 ? 'text-rose-600' : 'text-emerald-600'">
            {{ formatCurrency(auth.user?.TongNoPhat) }}
          </strong>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="rounded-lg px-4 py-2 text-xs font-semibold transition"
        :class="
          activeTab === tab.key
            ? 'bg-indigo-600 text-white'
            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
        "
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="borrowStore.loading" class="py-10 text-center text-slate-500">Đang tải...</div>

    <div v-else-if="filteredBorrows.length === 0" class="rounded-xl bg-white p-8 text-center text-slate-500">
      Không có phiếu mượn nào trong mục này.
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="item in filteredBorrows"
        :key="item._id"
        class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div class="flex items-center gap-2">
              <StatusBadge :status="item.TrangThai" />
              <span v-if="item.MaBanSao" class="text-xs font-mono text-slate-500">
                Bản sao: {{ item.MaBanSao }}
              </span>
            </div>
            <h3 class="mt-1.5 text-lg font-bold text-slate-800">{{ item.MaSach?.TenSach }}</h3>
            <div class="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>Đăng ký: {{ formatDate(item.NgayDangKy) }}</span>
              <span v-if="item.HanLaySach">Hạn lấy: {{ formatDate(item.HanLaySach) }}</span>
              <span v-if="item.NgayMuon">Ngày mượn: {{ formatDate(item.NgayMuon) }}</span>
              <span v-if="item.HanTra">Hạn trả: {{ formatDate(item.HanTra) }}</span>
              <span v-if="item.NgayTra">Ngày trả: {{ formatDate(item.NgayTra) }}</span>
              <span v-if="['DangMuon', 'QuaHan', 'DaTra', 'TraTre'].includes(item.TrangThai)">
                Gia hạn: {{ item.SoLanGiaHan }}/2
              </span>
            </div>
            <p v-if="item.SuCo?.TienPhat > 0" class="mt-2 text-xs text-rose-600">
              Phạt ({{ labelOf(LOAI_SU_CO_LABELS, item.SuCo.LoaiSuCo) }}): {{ formatCurrency(item.SuCo.TienPhat) }} —
              {{ item.SuCo.DaThanhToanPhat ? 'Đã thanh toán' : 'Chưa thanh toán' }}
            </p>
            <p v-else-if="item.tienPhatTamTinh > 0" class="mt-2 text-xs text-rose-600">
              Quá hạn {{ item.soNgayTre }} ngày — Phạt tạm tính: {{ formatCurrency(item.tienPhatTamTinh) }}
            </p>
            <p v-if="item.TrangThai === 'TuChoi' && item.SuCo?.MoTa" class="mt-1 text-xs text-slate-500">
              Lý do từ chối: {{ item.SuCo.MoTa }}
            </p>
            <p v-if="item.MSNV?.HoTenNV" class="mt-1 text-xs text-slate-500">
              Thủ thư xử lý: {{ item.MSNV.HoTenNV }}
            </p>
            <div v-if="item.LichSuGiaHan?.length" class="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
              <span class="font-medium">Lịch sử gia hạn:</span>
              <span v-for="(gh, idx) in item.LichSuGiaHan" :key="idx" class="ml-2">
                Lần {{ idx + 1 }} ({{ formatDate(gh.NgayGiaHan) }}: {{ formatDate(gh.HanTraCu) }} → {{ formatDate(gh.HanTraMoi) }})
              </span>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              v-if="['ChoDuyet', 'DaDuyet'].includes(item.TrangThai)"
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              @click="openModal('cancel', item._id)"
            >
              Hủy phiếu
            </button>
            <button
              v-if="item.TrangThai === 'DangMuon' && item.SoLanGiaHan < 2 && !isOverdue(item.HanTra)"
              class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              @click="handleRenew(item._id)"
            >
              Gia hạn (+7 ngày)
            </button>
            <button
              v-if="['DangMuon', 'QuaHan'].includes(item.TrangThai)"
              class="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
              @click="openModal('lost', item)"
            >
              Báo mất sách
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="modalState.show"
      :title="modalState.title"
      :message="modalState.message"
      :confirm-text="modalState.confirmText"
      :danger="true"
      @cancel="modalState.show = false"
      @confirm="handleModalConfirm"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useBorrowStore } from '../../stores/borrowStore';
import { useAuthStore } from '../../stores/authStore';
import StatusBadge from '../../components/StatusBadge.vue';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { showToast } from '../../utils/toast';
import { LOAI_SU_CO_LABELS, labelOf } from '../../utils/labels';

const borrowStore = useBorrowStore();
const auth = useAuthStore();

const modalState = reactive({
  show: false,
  type: '',
  targetId: null,
  title: '',
  message: '',
  confirmText: 'Xác nhận'
});

const activeTab = ref('all');
const tabs = [
  { key: 'all', label: 'Tất cả' },
  { key: 'active', label: 'Đang xử lý / Đang mượn' },
  { key: 'history', label: 'Lịch sử đã hoàn tất' }
];

const ACTIVE_STATUSES = ['ChoDuyet', 'DaDuyet', 'DangMuon', 'QuaHan'];
const HISTORY_STATUSES = ['DaTra', 'TraTre', 'HuHong', 'MatSach', 'TuChoi', 'DaHuy'];

const filteredBorrows = computed(() => {
  if (activeTab.value === 'active') {
    return borrowStore.myBorrows.filter((b) => ACTIVE_STATUSES.includes(b.TrangThai));
  }
  if (activeTab.value === 'history') {
    return borrowStore.myBorrows.filter((b) => HISTORY_STATUSES.includes(b.TrangThai));
  }
  return borrowStore.myBorrows;
});

const isOverdue = (hanTra) => (hanTra ? new Date() > new Date(hanTra) : false);
const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-');
const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const refreshAll = async () => {
  await Promise.all([borrowStore.fetchMyBorrows(), auth.fetchMe()]);
};

const openModal = (type, payload) => {
  if (type === 'cancel') {
    Object.assign(modalState, {
      show: true,
      type: 'cancel',
      targetId: payload,
      title: 'Xác nhận hủy phiếu mượn',
      message: 'Bạn có chắc muốn hủy phiếu mượn này không?',
      confirmText: 'Hủy phiếu'
    });
  } else {
    const phiBoiThuong = formatCurrency((payload.MaSach?.DonGia || 0) * 1.2);
    Object.assign(modalState, {
      show: true,
      type: 'lost',
      targetId: payload._id,
      title: 'Xác nhận báo mất sách',
      message: `Bạn xác nhận làm mất cuốn '${payload.MaSach?.TenSach}'? Hệ thống sẽ lập biên bản mất sách và ghi nhận mức bồi thường 120% giá bìa là ${phiBoiThuong}.`,
      confirmText: 'Xác nhận báo mất'
    });
  }
};

const handleModalConfirm = async () => {
  modalState.show = false;
  try {
    const res =
      modalState.type === 'cancel'
        ? await borrowStore.cancelBorrow(modalState.targetId)
        : await borrowStore.reportLost(modalState.targetId, 'Độc giả khai báo mất sách.');
    showToast(res.message);
    await refreshAll();
  } catch (err) {
    showToast(err.message || 'Thao tác thất bại.', 'error');
  }
};

const handleRenew = async (id) => {
  try {
    const res = await borrowStore.renewBorrow(id);
    showToast(res.message);
    await refreshAll();
  } catch (err) {
    showToast(err.message || 'Lỗi gia hạn.', 'error');
  }
};

onMounted(refreshAll);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Phiếu mượn của tôi</h1>
        <p class="text-sm text-slate-500">Theo dõi trạng thái mượn, gia hạn sách và công nợ phạt.</p>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
        Tổng nợ phạt:
        <strong class="text-rose-600">{{ formatCurrency(auth.user?.TongNoPhat) }}</strong>
      </div>
    </div>

    <p v-if="feedback" class="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">{{ feedback }}</p>

    <div v-if="borrowStore.loading" class="py-10 text-center text-slate-500">Đang tải...</div>

    <div v-else-if="borrowStore.myBorrows.length === 0" class="rounded-xl bg-white p-8 text-center text-slate-500">
      Bạn chưa có phiếu mượn nào.
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="item in borrowStore.myBorrows"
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
              <span>Gia hạn: {{ item.SoLanGiaHan }}/2</span>
            </div>
            <p v-if="item.SuCo?.TienPhat > 0" class="mt-2 text-xs text-rose-600">
              Phạt ({{ item.SuCo.LoaiSuCo }}): {{ formatCurrency(item.SuCo.TienPhat) }} —
              {{ item.SuCo.DaThanhToanPhat ? 'Đã thanh toán' : 'Chưa thanh toán' }}
            </p>
            <p v-else-if="item.tienPhatTamTinh > 0" class="mt-2 text-xs text-rose-600">
              Quá hạn {{ item.soNgayTre }} ngày — Phạt tạm tính: {{ formatCurrency(item.tienPhatTamTinh) }}
            </p>
            <p v-if="item.TrangThai === 'TuChoi' && item.SuCo?.MoTa" class="mt-1 text-xs text-slate-500">
              Lý do từ chối: {{ item.SuCo.MoTa }}
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              v-if="['ChoDuyet', 'DaDuyet'].includes(item.TrangThai)"
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              @click="handleCancel(item._id)"
            >
              Hủy phiếu
            </button>
            <button
              v-if="item.TrangThai === 'DangMuon' && item.SoLanGiaHan < 2"
              class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              @click="handleRenew(item._id)"
            >
              Gia hạn (+7 ngày)
            </button>
            <button
              v-if="['DangMuon', 'QuaHan'].includes(item.TrangThai)"
              class="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
              @click="openLostConfirm(item._id)"
            >
              Báo mất sách
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="showLostModal"
      title="Xác nhận báo mất sách"
      message="Hệ thống sẽ lập biên bản mất sách và tính phí bồi thường 120% giá bìa."
      confirm-text="Xác nhận báo mất"
      :danger="true"
      @cancel="showLostModal = false"
      @confirm="confirmReportLost"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useBorrowStore } from '../../stores/borrowStore';
import { useAuthStore } from '../../stores/authStore';
import StatusBadge from '../../components/StatusBadge.vue';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { showToast } from '../../utils/toast';

const borrowStore = useBorrowStore();
const auth = useAuthStore();
const feedback = ref('');
const showLostModal = ref(false);
const lostId = ref(null);

const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-');
const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const refreshAll = async () => {
  await Promise.all([borrowStore.fetchMyBorrows(), auth.fetchMe()]);
};

const handleCancel = async (id) => {
  try {
    const res = await borrowStore.cancelBorrow(id);
    feedback.value = res.message;
    await refreshAll();
  } catch (err) {
    feedback.value = err.message || 'Lỗi hủy phiếu.';
  }
};

const handleRenew = async (id) => {
  try {
    const res = await borrowStore.renewBorrow(id);
    feedback.value = res.message;
    await refreshAll();
  } catch (err) {
    feedback.value = err.message || 'Lỗi gia hạn.';
  }
};

const openLostConfirm = (id) => {
  lostId.value = id;
  showLostModal.value = true;
};

const confirmReportLost = async () => {
  showLostModal.value = false;
  try {
    const res = await borrowStore.reportLost(lostId.value, 'Độc giả khai báo mất sách.');
    showToast(res.message);
    await refreshAll();
  } catch (err) {
    showToast(err.message || 'Lỗi báo mất sách.', 'error');
  }
};

onMounted(refreshAll);
</script>

<template>
  <div v-if="bookStore.loading" class="py-12 text-center text-slate-500">Đang tải thông tin sách...</div>

  <div v-else-if="book" class="space-y-6">
    <button
      type="button"
      class="group inline-flex items-center gap-1 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-800"
      @click="$router.back()"
    >
      <span class="transition-transform duration-200 group-hover:-translate-x-1">←</span>
      <span>Quay lại trang trước</span>
    </button>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-start">
        <div class="flex flex-col gap-5 sm:flex-row">
          <div class="group w-40 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-slate-100 aspect-[2/3] shadow-sm transition-all duration-300 hover:border-indigo-300 hover:shadow-md">
            <img
              v-if="book.AnhBia"
              :src="book.AnhBia"
              :alt="book.TenSach"
              class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div v-else class="flex h-full w-full flex-col items-center justify-center text-indigo-300 transition-colors group-hover:text-indigo-500">
              <BookOpen class="h-10 w-10 transition-transform duration-300 group-hover:scale-110" />
            </div>
          </div>

          <div>
            <span class="rounded bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {{ book.MaSach }}
            </span>
            <h1 class="mt-2 text-2xl font-bold text-slate-900">{{ book.TenSach }}</h1>
            <div class="mt-3 space-y-1 text-sm text-slate-600">
              <p><strong>Thể loại:</strong> {{ book.TheLoai?.TenTheLoai || 'Chưa phân loại' }}</p>
              <p><strong>Tác giả / Nguồn gốc:</strong> {{ book.NguonGocTacGia || 'Đang cập nhật' }}</p>
              <p><strong>Nhà xuất bản:</strong> {{ book.MaNXB?.TenNXB }} ({{ book.MaNXB?.DiaChi }})</p>
              <p><strong>Năm xuất bản:</strong> {{ book.NamXuatBan || '-' }}</p>
              <p><strong>Giá bìa:</strong> {{ formatCurrency(book.DonGia) }}</p>
            </div>
            <p v-if="book.MoTa" class="mt-3 text-sm text-slate-600 leading-relaxed">{{ book.MoTa }}</p>
          </div>
        </div>

        <div class="rounded-xl border border-slate-200/80 bg-slate-50 p-4 text-center transition-all duration-300 hover:border-indigo-200 hover:bg-indigo-50/30 hover:shadow-sm md:min-w-[220px]">
          <p class="text-xs text-slate-500">Bản sao sẵn sàng</p>
          <p class="mt-1 text-3xl font-bold text-indigo-600">
            {{ book.SoQuyenKhaDung }} <span class="text-base font-normal text-slate-400">/ {{ book.SoQuyen }}</span>
          </p>

          <button
            v-if="auth.isReader"
            :disabled="book.SoQuyenKhaDung <= 0 || borrowing || !!borrowBlockReason"
            class="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            @click="showBorrowModal = true"
          >
            {{ borrowing ? 'Đang gửi...' : book.SoQuyenKhaDung > 0 ? 'Đăng ký mượn sách' : 'Đã hết sách' }}
          </button>
          <button
            type="button"
            class="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold active:scale-95 transition"
            :class="isLiked ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'"
            @click="handleToggleFavorite"
          >
            <Heart class="h-4 w-4" :class="isLiked ? 'fill-rose-500 text-rose-500' : ''" />
            <span>{{ isLiked ? 'Đã thích' : 'Yêu thích' }} ({{ book.luotThich || 0 }})</span>
          </button>
          <div
            v-if="auth.isReader && borrowBlockReason"
            class="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs font-medium text-rose-700"
          >
            {{ borrowBlockReason }}
          </div>
          <router-link
            v-if="borrowSuccess"
            to="/my-borrows"
            class="mt-2 block w-full rounded-lg border border-indigo-600 px-4 py-2 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50"
          >
            Xem phiếu mượn của tôi →
          </router-link>
          <router-link
            v-else-if="!auth.isAuthenticated"
            to="/login"
            class="mt-4 block w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md"
          >
            Đăng nhập để mượn
          </router-link>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="showBorrowModal"
      title="Xác nhận đăng ký mượn sách"
      :message="`Bạn muốn đăng ký mượn sách '${book.TenSach}'?`"
      confirm-text="Đăng ký mượn"
      @cancel="showBorrowModal = false"
      @confirm="handleBorrow"
    />

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-lg font-bold text-slate-800">Danh sách bản sao vật lý ({{ book.BanSao?.length || 0 }})</h2>
      <div class="mt-4 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th class="px-3 py-2.5">Mã bản sao</th>
              <th class="px-3 py-2.5">Tình trạng vật lý</th>
              <th class="px-3 py-2.5">Trạng thái lưu thông</th>
              <th class="px-3 py-2.5">Ghi chú</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="copy in book.BanSao"
              :key="copy.MaBanSao"
              class="group transition-colors duration-150 hover:bg-indigo-50/50"
            >
              <td class="px-3 py-2.5 font-mono font-medium text-slate-800 transition-colors group-hover:text-indigo-600">
                {{ copy.MaBanSao }}
              </td>
              <td class="px-3 py-2.5 text-slate-700">
                {{ labelOf(TINH_TRANG_VAT_LY_LABELS, copy.TinhTrangVatLy) }}
              </td>
              <td class="px-3 py-2.5">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium transition-transform duration-150 group-hover:scale-105"
                  :class="
                    copy.TrangThaiLuuThong === 'SanSang'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-700'
                  "
                >
                  {{ labelOf(TRANG_THAI_LUU_THONG_LABELS, copy.TrangThaiLuuThong) }}
                </span>
              </td>
              <td class="px-3 py-2.5 text-slate-500">{{ copy.GhiChuVatLy || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { BookOpen, Heart } from 'lucide-vue-next';
import { useBookStore } from '../../stores/bookStore';
import { useBorrowStore } from '../../stores/borrowStore';
import { useAuthStore } from '../../stores/authStore';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { showToast } from '../../utils/toast';
import {
  TINH_TRANG_VAT_LY_LABELS,
  TRANG_THAI_LUU_THONG_LABELS,
  labelOf
} from '../../utils/labels';

const route = useRoute();
const bookStore = useBookStore();
const borrowStore = useBorrowStore();
const auth = useAuthStore();

const borrowing = ref(false);
const showBorrowModal = ref(false);
const borrowSuccess = ref(false);

const book = computed(() => bookStore.currentBook);
const isLiked = computed(() => (book.value ? auth.favoriteIds.includes(book.value._id) : false));

const handleToggleFavorite = async () => {
  if (!auth.isReader) {
    showToast('Vui lòng đăng nhập tài khoản Độc giả để yêu thích sách.', 'error');
    return;
  }
  try {
    await auth.toggleFavorite(book.value._id);
  } catch (err) {
    showToast(err.message || 'Không thể cập nhật yêu thích.', 'error');
  }
};

const borrowBlockReason = computed(() => {
  const u = auth.user;
  if (!u || !auth.isReader) return '';
  if (u.TrangThaiTaiKhoan === 'BiKhoa') return 'Tài khoản của bạn đang bị khóa.';
  if ((u.TongNoPhat || 0) > 0) return 'Vui lòng thanh toán nợ phạt trước khi mượn sách mới.';
  if ((u.SoSachDangMuon || 0) >= 3) return 'Bạn đã đạt giới hạn tối đa 3 quyển đang mượn/đặt chỗ.';
  return '';
});

const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const handleBorrow = async () => {
  showBorrowModal.value = false;
  borrowing.value = true;
  try {
    const res = await borrowStore.registerBorrow(book.value._id);
    showToast(res.message);
    borrowSuccess.value = true;
    await Promise.all([bookStore.fetchBookById(book.value._id), auth.fetchMe()]);
  } catch (err) {
    showToast(err.message || 'Không thể đăng ký mượn sách.', 'error');
  } finally {
    borrowing.value = false;
  }
};

onMounted(() => {
  bookStore.fetchBookById(route.params.id);
});
</script>

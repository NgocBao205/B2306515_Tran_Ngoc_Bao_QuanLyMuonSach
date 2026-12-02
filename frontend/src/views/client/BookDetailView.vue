<template>
  <div v-if="bookStore.loading" class="py-12 text-center text-slate-500">Đang tải thông tin sách...</div>

  <div v-else-if="book" class="space-y-6">
    <router-link to="/" class="inline-flex items-center text-sm text-indigo-600 hover:underline">
      ← Quay lại kho sách
    </router-link>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-start">
        <div class="flex flex-col gap-5 sm:flex-row">
          <div class="w-40 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-slate-100 aspect-[2/3]">
            <img v-if="book.AnhBia" :src="book.AnhBia" :alt="book.TenSach" class="h-full w-full object-cover" />
            <div v-else class="flex h-full w-full flex-col items-center justify-center text-indigo-300">
              <BookOpen class="h-10 w-10" />
            </div>
          </div>

          <div>
            <span class="rounded bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {{ book.MaSach }}
            </span>
            <h1 class="mt-2 text-2xl font-bold text-slate-900">{{ book.TenSach }}</h1>
            <div class="mt-3 space-y-1 text-sm text-slate-600">
              <p><strong>Tác giả / Nguồn gốc:</strong> {{ book.NguonGocTacGia || 'Đang cập nhật' }}</p>
              <p><strong>Nhà xuất bản:</strong> {{ book.MaNXB?.TenNXB }} ({{ book.MaNXB?.DiaChi }})</p>
              <p><strong>Năm xuất bản:</strong> {{ book.NamXuatBan || '-' }}</p>
              <p><strong>Giá bìa:</strong> {{ formatCurrency(book.DonGia) }}</p>
            </div>
            <p v-if="book.MoTa" class="mt-3 text-sm text-slate-600 leading-relaxed">{{ book.MoTa }}</p>
          </div>
        </div>

        <div class="rounded-xl bg-slate-50 p-4 text-center md:min-w-[220px]">
          <p class="text-xs text-slate-500">Bản sao sẵn sàng</p>
          <p class="mt-1 text-3xl font-bold text-indigo-600">
            {{ book.SoQuyenKhaDung }} <span class="text-base font-normal text-slate-400">/ {{ book.SoQuyen }}</span>
          </p>

          <button
            v-if="auth.isReader"
            :disabled="book.SoQuyenKhaDung <= 0 || borrowing"
            class="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            @click="handleBorrow"
          >
            {{ borrowing ? 'Đang gửi...' : book.SoQuyenKhaDung > 0 ? 'Đăng ký mượn sách' : 'Đã hết sách' }}
          </button>
          <router-link
            v-else-if="!auth.isAuthenticated"
            to="/auth"
            class="mt-4 block w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Đăng nhập để mượn
          </router-link>
        </div>
      </div>

      <p v-if="message" class="mt-4 rounded-lg p-3 text-sm" :class="isError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'">
        {{ message }}
      </p>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-lg font-bold text-slate-800">Danh sách bản sao vật lý ({{ book.BanSao?.length || 0 }})</h2>
      <div class="mt-4 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th class="py-2 pr-4">Mã bản sao</th>
              <th class="py-2 pr-4">Tình trạng vật lý</th>
              <th class="py-2 pr-4">Trạng thái lưu thông</th>
              <th class="py-2">Ghi chú</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="copy in book.BanSao" :key="copy.MaBanSao">
              <td class="py-2.5 pr-4 font-medium text-slate-800">{{ copy.MaBanSao }}</td>
              <td class="py-2.5 pr-4">{{ labelOf(TINH_TRANG_VAT_LY_LABELS, copy.TinhTrangVatLy) }}</td>
              <td class="py-2.5 pr-4">
                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-medium"
                  :class="
                    copy.TrangThaiLuuThong === 'SanSang'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-700'
                  "
                >
                  {{ labelOf(TRANG_THAI_LUU_THONG_LABELS, copy.TrangThaiLuuThong) }}
                </span>
              </td>
              <td class="py-2.5 text-slate-500">{{ copy.GhiChuVatLy || '-' }}</td>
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
import { BookOpen } from 'lucide-vue-next';
import { useBookStore } from '../../stores/bookStore';
import { useBorrowStore } from '../../stores/borrowStore';
import { useAuthStore } from '../../stores/authStore';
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
const message = ref('');
const isError = ref(false);

const book = computed(() => bookStore.currentBook);

const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const handleBorrow = async () => {
  borrowing.value = true;
  message.value = '';
  isError.value = false;
  try {
    const res = await borrowStore.registerBorrow(book.value._id);
    message.value = res.message;
    await bookStore.fetchBookById(book.value._id);
  } catch (err) {
    isError.value = true;
    message.value = err.message || 'Không thể đăng ký mượn sách.';
  } finally {
    borrowing.value = false;
  }
};

onMounted(() => {
  bookStore.fetchBookById(route.params.id);
});
</script>

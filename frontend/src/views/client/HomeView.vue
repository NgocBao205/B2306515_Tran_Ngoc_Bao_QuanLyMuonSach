<template>
  <div class="space-y-6">
    <div class="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white shadow">
      <h1 class="text-2xl font-bold sm:text-3xl">Tra cứu & Đăng ký Mượn Sách Online</h1>
      <p class="mt-1 text-sm text-indigo-100">
        Theo dõi số lượng bản sao sẵn sàng theo thời gian thực và đặt mượn nhanh chóng.
      </p>

      <div class="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          v-model="search"
          type="text"
          placeholder="Tìm theo tên sách, mã sách hoặc tác giả..."
          class="flex-1 rounded-lg bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
          @keyup.enter="loadBooks(1)"
        />
        <select
          v-model="selectedNXB"
          class="rounded-lg bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-none"
          @change="loadBooks(1)"
        >
          <option value="">Tất cả Nhà xuất bản</option>
          <option v-for="nxb in bookStore.publishers" :key="nxb._id" :value="nxb._id">
            {{ nxb.TenNXB }}
          </option>
        </select>
        <input
          v-model="namXuatBan"
          type="number"
          placeholder="Năm XB"
          class="w-28 rounded-lg bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
          @keyup.enter="loadBooks(1)"
        />
        <button
          class="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          @click="loadBooks(1)"
        >
          Tìm kiếm
        </button>
      </div>
    </div>

    <div v-if="bookStore.loading" class="py-12 text-center text-slate-500">Đang tải dữ liệu...</div>

    <div v-else-if="bookStore.books.length === 0" class="py-12 text-center text-slate-500">
      Không tìm thấy đầu sách phù hợp.
    </div>

    <div v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="book in bookStore.books"
        :key="book._id"
        class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
      >
        <div>
          <div class="flex items-start justify-between gap-2">
            <span class="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
              {{ book.MaSach }}
            </span>
            <span
              class="rounded-full px-2.5 py-0.5 text-xs font-medium"
              :class="
                book.SoQuyenKhaDung > 0
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-700'
              "
            >
              {{ book.SoQuyenKhaDung > 0 ? `Còn ${book.SoQuyenKhaDung}/${book.SoQuyen} quyển` : 'Hết sách' }}
            </span>
          </div>

          <h2 class="mt-3 text-lg font-bold text-slate-800 line-clamp-2">{{ book.TenSach }}</h2>
          <p class="mt-1 text-sm text-slate-500">Tác giả: {{ book.NguonGocTacGia || 'Đang cập nhật' }}</p>
          <p class="text-xs text-slate-400 mt-0.5">
            NXB: {{ book.MaNXB?.TenNXB || '-' }} • Năm XB: {{ book.NamXuatBan || '-' }}
          </p>
        </div>

        <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span class="text-sm font-semibold text-slate-700">
            {{ formatCurrency(book.DonGia) }}
          </span>
          <router-link
            :to="`/books/${book._id}`"
            class="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Xem chi tiết
          </router-link>
        </div>
      </div>
    </div>

    <div
      v-if="bookStore.pagination.totalPages > 1"
      class="flex items-center justify-center gap-2 pt-2"
    >
      <button
        v-for="p in bookStore.pagination.totalPages"
        :key="p"
        class="rounded-lg px-3 py-1.5 text-sm font-medium"
        :class="
          p === bookStore.pagination.page
            ? 'bg-indigo-600 text-white'
            : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
        "
        @click="loadBooks(p)"
      >
        {{ p }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useBookStore } from '../../stores/bookStore';

const bookStore = useBookStore();
const search = ref('');
const selectedNXB = ref('');
const namXuatBan = ref('');

const loadBooks = (page = 1) => {
  bookStore.fetchBooks({
    search: search.value || undefined,
    maNXB: selectedNXB.value || undefined,
    namXuatBan: namXuatBan.value || undefined,
    page,
    limit: 12
  });
};

const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

onMounted(() => {
  bookStore.fetchPublishers();
  loadBooks(1);
});
</script>

<template>
  <div ref="listTopRef" class="space-y-6">
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h1 class="text-2xl font-bold text-slate-800">Kho sách Thư viện</h1>
      <p class="mt-1 text-sm text-slate-500">Tra cứu theo tên sách, tác giả, nhà xuất bản và năm xuất bản.</p>

      <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          v-model="search"
          type="text"
          placeholder="Tìm theo tên sách, mã sách hoặc tác giả..."
          class="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          @keyup.enter="applyFilters(1)"
        />
        <select
          v-model="selectedNXB"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          @change="applyFilters(1)"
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
          class="w-full sm:w-28 rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          @keyup.enter="applyFilters(1)"
        />
        <button
          class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          @click="applyFilters(1)"
        >
          Tìm kiếm
        </button>
        <button
          v-if="hasActiveFilter"
          class="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          @click="resetFilters"
        >
          Đặt lại
        </button>
      </div>

      <div class="mt-3 flex items-center">
        <label class="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input
            v-model="chiConSach"
            type="checkbox"
            class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            @change="applyFilters(1)"
          />
          <span>Chỉ hiện sách còn bản sao</span>
        </label>
      </div>
    </div>

    <!-- Thanh trạng thái kết quả & sắp xếp -->
    <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-center text-sm text-slate-600">
      <span>
        Hiển thị <strong>{{ bookStore.books.length }}</strong> / <strong>{{ bookStore.pagination.total }}</strong> kết quả
      </span>
      <div class="flex items-center gap-2">
        <span>Sắp xếp:</span>
        <select
          v-model="sortBy"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          @change="applyFilters(1)"
        >
          <option value="newest">Mới nhất</option>
          <option value="name_asc">Tên A–Z</option>
          <option value="available_desc">Còn sách sẵn sàng</option>
        </select>
      </div>
    </div>

    <div v-if="bookStore.loading" class="py-12 text-center text-slate-500">Đang tải dữ liệu...</div>

    <div v-else-if="bookStore.books.length === 0" class="rounded-xl bg-white py-12 text-center text-slate-500">
      Không tìm thấy đầu sách phù hợp.
    </div>

    <div v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="book in bookStore.books"
        :key="book._id"
        class="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-xl"
      >
        <div>
          <router-link
            :to="`/books/${book._id}`"
            class="flex h-56 w-full items-center justify-center overflow-hidden bg-slate-50 p-3 transition-colors duration-300 group-hover:bg-indigo-50/40"
          >
            <img
              v-if="book.AnhBia"
              :src="book.AnhBia"
              :alt="book.TenSach"
              class="h-full w-auto rounded object-contain shadow-sm transition-transform duration-300 ease-out group-hover:scale-105"
            />
            <div
              v-else
              class="flex h-full w-full flex-col items-center justify-center p-4 text-center text-indigo-300 transition-transform duration-300 group-hover:scale-105 group-hover:text-indigo-500"
            >
              <BookOpen class="h-10 w-10" />
              <span class="mt-2 text-xs font-medium text-slate-400">{{ book.MaSach }}</span>
            </div>
          </router-link>

          <div class="p-4">
            <div class="flex items-start justify-between gap-2">
              <span class="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 transition-colors group-hover:bg-indigo-100">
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
                {{ book.SoQuyenKhaDung > 0 ? `Còn ${book.SoQuyenKhaDung}/${book.SoQuyen}` : 'Hết sách' }}
              </span>
            </div>

            <router-link :to="`/books/${book._id}`">
              <h2 class="mt-2.5 text-base font-bold text-slate-800 line-clamp-2 transition-colors duration-200 group-hover:text-indigo-600">
                {{ book.TenSach }}
              </h2>
            </router-link>
            <p class="mt-1 text-xs text-slate-500">Tác giả: {{ book.NguonGocTacGia || 'Đang cập nhật' }}</p>
            <p class="mt-0.5 text-xs text-slate-400">
              NXB: {{ book.MaNXB?.TenNXB || '-' }} • {{ book.NamXuatBan || '-' }}
            </p>
          </div>
        </div>

        <div class="flex items-center justify-between border-t border-slate-100 px-4 py-3 transition-colors group-hover:border-indigo-100">
          <span class="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600 transition-colors duration-200 group-hover:bg-indigo-50 group-hover:text-indigo-700">
            {{ book.TheLoai || 'Tổng hợp' }}
          </span>
          <router-link
            :to="`/books/${book._id}`"
            class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:bg-indigo-700 hover:shadow group-hover:bg-indigo-700"
          >
            Xem chi tiết
          </router-link>
        </div>
      </div>
    </div>

    <div
      v-if="bookStore.pagination.totalPages > 1"
      class="flex flex-wrap items-center justify-center gap-2 pt-2"
    >
      <button
        :disabled="bookStore.pagination.page <= 1"
        class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        @click="changePage(bookStore.pagination.page - 1)"
      >
        Trước
      </button>
      <button
        v-for="p in bookStore.pagination.totalPages"
        :key="p"
        class="rounded-lg px-3 py-1.5 text-sm font-medium"
        :class="
          p === bookStore.pagination.page
            ? 'bg-indigo-600 text-white'
            : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
        "
        @click="changePage(p)"
      >
        {{ p }}
      </button>
      <button
        :disabled="bookStore.pagination.page >= bookStore.pagination.totalPages"
        class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        @click="changePage(bookStore.pagination.page + 1)"
      >
        Sau
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { BookOpen } from 'lucide-vue-next';
import { useBookStore } from '../../stores/bookStore';

const route = useRoute();
const router = useRouter();
const bookStore = useBookStore();

const listTopRef = ref(null);
const search = ref(route.query.search || '');
const selectedNXB = ref(route.query.maNXB || '');
const namXuatBan = ref(route.query.namXuatBan || '');
const chiConSach = ref(route.query.chiConSach === 'true');
const sortBy = ref(route.query.sort || 'newest');

const hasActiveFilter = computed(
  () => !!(search.value || selectedNXB.value || namXuatBan.value || chiConSach.value)
);

const loadBooks = (page = 1) => {
  bookStore.fetchBooks({
    search: search.value || undefined,
    maNXB: selectedNXB.value || undefined,
    namXuatBan: namXuatBan.value || undefined,
    chiConSach: chiConSach.value ? 'true' : undefined,
    sort: sortBy.value,
    page,
    limit: 12
  });
};

const applyFilters = (page = 1) => {
  router.replace({
    path: '/books',
    query: {
      search: search.value || undefined,
      maNXB: selectedNXB.value || undefined,
      namXuatBan: namXuatBan.value || undefined,
      chiConSach: chiConSach.value ? 'true' : undefined,
      sort: sortBy.value !== 'newest' ? sortBy.value : undefined
    }
  });
  loadBooks(page);
};

const resetFilters = () => {
  search.value = '';
  selectedNXB.value = '';
  namXuatBan.value = '';
  chiConSach.value = false;
  sortBy.value = 'newest';
  applyFilters(1);
};

const changePage = (p) => {
  loadBooks(p);
  listTopRef.value?.scrollIntoView({ behavior: 'smooth' });
};

watch(
  () => route.query.search,
  (val) => {
    search.value = val || '';
    loadBooks(1);
  }
);

onMounted(() => {
  bookStore.fetchPublishers();
  loadBooks(1);
});
</script>

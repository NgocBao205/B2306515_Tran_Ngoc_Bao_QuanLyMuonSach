<template>
  <div class="space-y-8">
    <!-- Hero Carousel -->
    <div v-if="carouselBooks.length > 0" class="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-indigo-50 via-white to-blue-50 p-6 shadow-sm sm:p-8">
      <div class="flex flex-col items-center gap-6 md:flex-row">
        <div class="h-64 w-44 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
          <img
            v-if="currentSlide.AnhBia"
            :src="currentSlide.AnhBia"
            :alt="currentSlide.TenSach"
            class="h-full w-full object-cover"
          />
          <div v-else class="flex h-full w-full flex-col items-center justify-center bg-indigo-50 text-indigo-300">
            <BookOpen class="h-12 w-12" />
            <span class="mt-2 text-xs font-medium text-slate-400">{{ currentSlide.MaSach }}</span>
          </div>
        </div>

        <div class="flex-1 text-center md:text-left">
          <span class="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
            Sách mới cập nhật
          </span>
          <h1 class="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{{ currentSlide.TenSach }}</h1>
          <p class="mt-1 text-sm text-slate-600">Tác giả: {{ currentSlide.NguonGocTacGia || 'Đang cập nhật' }}</p>
          <p class="mt-2 text-sm text-slate-500 line-clamp-2">
            {{ currentSlide.MoTa || 'Khám phá ngay đầu sách mới nhất vừa được bổ sung vào kho thư viện.' }}
          </p>

          <div class="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
            <router-link
              :to="auth.isAuthenticated ? `/books/${currentSlide._id}` : '/login'"
              class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Mượn ngay
            </router-link>
            <router-link
              :to="`/books/${currentSlide._id}`"
              class="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Xem chi tiết
            </router-link>
          </div>
        </div>
      </div>

      <button
        type="button"
        class="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1.5 text-slate-600 shadow hover:bg-white"
        @click="prevSlide"
      >
        <ChevronLeft class="h-5 w-5" />
      </button>
      <button
        type="button"
        class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1.5 text-slate-600 shadow hover:bg-white"
        @click="nextSlide"
      >
        <ChevronRight class="h-5 w-5" />
      </button>

      <div class="mt-4 flex justify-center gap-2">
        <button
          v-for="(_, idx) in carouselBooks"
          :key="idx"
          type="button"
          class="h-2 rounded-full transition-all"
          :class="idx === slideIndex ? 'w-6 bg-indigo-600' : 'w-2 bg-slate-300'"
          @click="slideIndex = idx"
        ></button>
      </div>
    </div>

    <!-- Gợi ý cho bạn -->
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-slate-800">Gợi ý cho bạn</h2>
      <router-link
        to="/books"
        class="text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
      >
        Xem tất cả kho sách →
      </router-link>
    </div>

    <div v-if="bookStore.loading" class="py-12 text-center text-slate-500">Đang tải dữ liệu...</div>

    <div v-else-if="bookStore.books.length === 0" class="py-12 text-center text-slate-500">
      Chưa có đầu sách nào trong kho.
    </div>

    <div v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="book in bookStore.books"
        :key="book._id"
        class="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
      >
        <div>
          <div class="h-48 w-full overflow-hidden bg-gradient-to-br from-indigo-50 to-slate-100">
            <img
              v-if="book.AnhBia"
              :src="book.AnhBia"
              :alt="book.TenSach"
              class="h-full w-full object-cover"
            />
            <div v-else class="flex h-full w-full flex-col items-center justify-center p-4 text-center text-indigo-300">
              <BookOpen class="h-10 w-10" />
              <span class="mt-2 text-xs font-medium text-slate-400">{{ book.MaSach }}</span>
            </div>
          </div>

          <div class="p-4">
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
                {{ book.SoQuyenKhaDung > 0 ? `Còn ${book.SoQuyenKhaDung}/${book.SoQuyen}` : 'Hết sách' }}
              </span>
            </div>

            <h3 class="mt-2.5 text-base font-bold text-slate-800 line-clamp-2">{{ book.TenSach }}</h3>
            <p class="mt-1 text-xs text-slate-500">Tác giả: {{ book.NguonGocTacGia || 'Đang cập nhật' }}</p>
            <p class="text-xs text-slate-400 mt-0.5">
              NXB: {{ book.MaNXB?.TenNXB || '-' }} • {{ book.NamXuatBan || '-' }}
            </p>
          </div>
        </div>

        <div class="flex items-center justify-between border-t border-slate-100 px-4 py-3">
          <span class="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
            {{ book.TheLoai || 'Tổng hợp' }}
          </span>
          <router-link
            :to="`/books/${book._id}`"
            class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Xem chi tiết
          </router-link>
        </div>
      </div>
    </div>

    <!-- CTA Banner -->
    <div class="flex flex-col items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-blue-50 p-6 sm:flex-row">
      <div>
        <h3 class="text-lg font-bold text-slate-800">Bạn chưa tìm thấy sách ưng ý?</h3>
        <p class="text-sm text-slate-600">Khám phá toàn bộ thư viện ngay với bộ lọc theo nhà xuất bản và năm xuất bản.</p>
      </div>
      <router-link
        to="/books"
        class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap"
      >
        Khám phá Kho sách →
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { useBookStore } from '../../stores/bookStore';
import { useAuthStore } from '../../stores/authStore';

const bookStore = useBookStore();
const auth = useAuthStore();

const slideIndex = ref(0);
let timer = null;

const carouselBooks = computed(() => bookStore.books.slice(0, 5));
const currentSlide = computed(() => carouselBooks.value[slideIndex.value] || {});

const nextSlide = () => {
  if (carouselBooks.value.length === 0) return;
  slideIndex.value = (slideIndex.value + 1) % carouselBooks.value.length;
};

const prevSlide = () => {
  if (carouselBooks.value.length === 0) return;
  slideIndex.value = (slideIndex.value - 1 + carouselBooks.value.length) % carouselBooks.value.length;
};

onMounted(() => {
  bookStore.fetchBooks({ page: 1, limit: 8 });
  timer = setInterval(nextSlide, 5000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

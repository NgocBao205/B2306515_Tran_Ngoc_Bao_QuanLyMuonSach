<template>
  <div class="space-y-8">
    <!-- Hero Carousel -->
    <div v-if="carouselBooks.length > 0" class="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-indigo-50 via-white to-blue-50 p-6 shadow-md sm:p-8">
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
              class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 active:scale-95 transition"
            >
              Mượn ngay
            </router-link>
            <router-link
              :to="`/books/${currentSlide._id}`"
              class="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 active:scale-95 transition"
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

    <!-- Quick Search & Category Pills -->
    <div class="space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row">
        <input
          v-model="quickSearch"
          type="text"
          placeholder="Tìm nhanh theo tên sách, mã sách hoặc tác giả..."
          class="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
          @keyup.enter="goToSearch"
        />
        <button
          type="button"
          class="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 active:scale-95 transition"
          @click="goToSearch"
        >
          Tìm kiếm
        </button>
      </div>

      <div v-if="bookStore.categories.length" class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-semibold text-slate-500 mr-1">Khám phá theo Thể loại:</span>
        <router-link
          v-for="cat in bookStore.categories"
          :key="cat._id"
          :to="{ path: '/books', query: { theLoai: cat._id } }"
          class="rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition"
        >
          {{ cat.TenTheLoai }}
        </router-link>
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
        class="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-2 transition-all duration-300"
      >
        <div>
          <!-- Khung trưng bày trọn vẹn bìa sách -->
          <router-link
            :to="`/books/${book._id}`"
            class="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-slate-100/90 via-indigo-50/40 to-slate-100 p-4"
          >
            <img
              v-if="book.AnhBia"
              :src="book.AnhBia"
              :alt="book.TenSach"
              class="max-h-full max-w-full rounded-md object-contain shadow-md ring-1 ring-black/5 transition-transform duration-500 group-hover:scale-105"
            />
            <div
              v-else
              class="flex h-full w-3/4 flex-col items-center justify-center rounded-md border border-indigo-100 bg-white p-4 text-center text-indigo-300 shadow-xs"
            >
              <BookOpen class="h-10 w-10" />
              <span class="mt-2 text-xs font-medium text-slate-400">{{ book.MaSach }}</span>
            </div>

            <button
              type="button"
              class="absolute right-2.5 top-2.5 z-10 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 ring-slate-200/60 backdrop-blur hover:bg-white active:scale-95 transition"
              :class="isLiked(book._id) ? 'text-rose-600' : 'text-slate-600'"
              @click.prevent.stop="handleToggleFavorite(book._id)"
            >
              <Heart class="h-3.5 w-3.5" :class="isLiked(book._id) ? 'fill-rose-500 text-rose-500' : ''" />
              <span>{{ book.luotThich || 0 }}</span>
            </button>
          </router-link>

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
          <router-link
            v-if="book.TheLoai?._id"
            :to="{ path: '/books', query: { theLoai: book.TheLoai._id } }"
            class="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition"
          >
            {{ book.TheLoai.TenTheLoai }}
          </router-link>
          <span v-else class="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
            Chưa phân loại
          </span>
          <router-link
            :to="`/books/${book._id}`"
            class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 active:scale-95 transition"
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
        <p class="text-sm text-slate-600">Khám phá toàn bộ thư viện ngay với bộ lọc theo thể loại, nhà xuất bản và năm xuất bản.</p>
      </div>
      <router-link
        to="/books"
        class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 active:scale-95 transition whitespace-nowrap"
      >
        Khám phá Kho sách →
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { BookOpen, ChevronLeft, ChevronRight, Heart } from 'lucide-vue-next';
import { useBookStore } from '../../stores/bookStore';
import { useAuthStore } from '../../stores/authStore';
import { showToast } from '../../utils/toast';

const router = useRouter();
const bookStore = useBookStore();
const auth = useAuthStore();

const quickSearch = ref('');
const slideIndex = ref(0);
let timer = null;

const carouselBooks = computed(() => bookStore.books.slice(0, 5));
const currentSlide = computed(() => carouselBooks.value[slideIndex.value] || {});

const isLiked = (id) => auth.favoriteIds.includes(id);

const handleToggleFavorite = async (sachId) => {
  if (!auth.isReader) {
    showToast('Vui lòng đăng nhập tài khoản Độc giả để yêu thích sách.', 'error');
    return;
  }
  try {
    await auth.toggleFavorite(sachId);
  } catch (err) {
    showToast(err.message || 'Không thể cập nhật yêu thích.', 'error');
  }
};

const goToSearch = () => {
  const q = quickSearch.value.trim();
  router.push({ path: '/books', query: q ? { search: q } : {} });
};

const nextSlide = () => {
  if (carouselBooks.value.length === 0) return;
  slideIndex.value = (slideIndex.value + 1) % carouselBooks.value.length;
};

const prevSlide = () => {
  if (carouselBooks.value.length === 0) return;
  slideIndex.value = (slideIndex.value - 1 + carouselBooks.value.length) % carouselBooks.value.length;
};

onMounted(() => {
  bookStore.fetchCategories();
  bookStore.fetchBooks({ page: 1, limit: 8 });
  timer = setInterval(nextSlide, 5000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

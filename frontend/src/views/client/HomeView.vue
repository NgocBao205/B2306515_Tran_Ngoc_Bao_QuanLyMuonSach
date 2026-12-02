<template>
  <div class="space-y-8">
    <!-- Hero Carousel -->
    <!-- Hero Carousel -->
    <div
      v-if="carouselBooks.length > 0"
      class="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      @mouseenter="pauseCarousel"
      @mouseleave="resumeCarousel"
    >
      <!-- Lớp nền mờ động lấy màu từ chính ảnh bìa sách hiện tại -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <Transition name="fade-bg">
          <img
            v-if="currentSlide.AnhBia"
            :key="currentSlide._id"
            :src="currentSlide.AnhBia"
            alt=""
            aria-hidden="true"
            class="absolute inset-0 h-full w-full scale-150 object-cover opacity-25 blur-2xl saturate-150"
          />
          <div
            v-else
            :key="`fallback-${currentSlide._id}`"
            class="absolute inset-0 bg-gradient-to-r from-indigo-100/60 via-white to-blue-100/60"
          ></div>
        </Transition>
        <!-- Lớp phủ sáng giúp chữ bên trái luôn rõ nét, bên phải lộ sắc màu bìa sách -->
        <div class="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/55"></div>
      </div>

      <!-- Nội dung chính (nổi lên trên nền mờ với z-10) -->
      <Transition :name="slideDirection" mode="out-in">
        <div :key="currentSlide._id" class="relative z-10 flex flex-col items-center gap-6 md:flex-row">
          <div class="h-64 w-44 flex-shrink-0 overflow-hidden rounded-xl border border-white/80 bg-white shadow-lg transition-transform duration-500 hover:scale-105">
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
            <span class="inline-block rounded-full bg-indigo-100/90 px-3 py-1 text-xs font-semibold text-indigo-700 backdrop-blur-xs">
              Sách mới cập nhật
            </span>
            <h1 class="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{{ currentSlide.TenSach }}</h1>
            <p class="mt-1 text-sm font-medium text-slate-700">Tác giả: {{ currentSlide.NguonGocTacGia || 'Đang cập nhật' }}</p>
            <p class="mt-2 text-sm text-slate-600 line-clamp-2">
              {{ currentSlide.MoTa || 'Khám phá ngay đầu sách mới nhất vừa được bổ sung vào kho thư viện.' }}
            </p>

            <div class="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
              <router-link
                :to="auth.isAuthenticated ? `/books/${currentSlide._id}` : '/login'"
                class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow"
              >
                Mượn ngay
              </router-link>
              <router-link
                :to="`/books/${currentSlide._id}`"
                class="rounded-lg border border-slate-300/90 bg-white/90 px-5 py-2.5 text-sm font-medium text-slate-700 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:text-indigo-600"
              >
                Xem chi tiết
              </router-link>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Nút điều hướng -->
      <button
        type="button"
        class="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-600 opacity-0 shadow-md transition-all duration-300 hover:scale-110 hover:bg-indigo-600 hover:text-white group-hover:opacity-100"
        @click="prevSlide"
      >
        <ChevronLeft class="h-5 w-5" />
      </button>
      <button
        type="button"
        class="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-600 opacity-0 shadow-md transition-all duration-300 hover:scale-110 hover:bg-indigo-600 hover:text-white group-hover:opacity-100"
        @click="nextSlide"
      >
        <ChevronRight class="h-5 w-5" />
      </button>

      <!-- Dots điều hướng -->
      <div class="relative z-10 mt-4 flex justify-center gap-2">
        <button
          v-for="(_, idx) in carouselBooks"
          :key="idx"
          type="button"
          class="h-2 rounded-full transition-all duration-300 hover:bg-indigo-400"
          :class="idx === slideIndex ? 'w-6 bg-indigo-600' : 'w-2 bg-slate-300/90'"
          @click="goToSlide(idx)"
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
              <h3 class="mt-2.5 text-base font-bold text-slate-800 line-clamp-2 transition-colors duration-200 group-hover:text-indigo-600">
                {{ book.TenSach }}
              </h3>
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
const slideDirection = ref('slide-left');
let timer = null;

const carouselBooks = computed(() => bookStore.books.slice(0, 5));
const currentSlide = computed(() => carouselBooks.value[slideIndex.value] || {});

const nextSlide = () => {
  if (carouselBooks.value.length === 0) return;
  slideDirection.value = 'slide-left';
  slideIndex.value = (slideIndex.value + 1) % carouselBooks.value.length;
};

const prevSlide = () => {
  if (carouselBooks.value.length === 0) return;
  slideDirection.value = 'slide-right';
  slideIndex.value = (slideIndex.value - 1 + carouselBooks.value.length) % carouselBooks.value.length;
};

const goToSlide = (idx) => {
  slideDirection.value = idx > slideIndex.value ? 'slide-left' : 'slide-right';
  slideIndex.value = idx;
};

const pauseCarousel = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const resumeCarousel = () => {
  pauseCarousel();
  timer = setInterval(nextSlide, 5000);
};

onMounted(() => {
  bookStore.fetchBooks({ page: 1, limit: 8 });
  resumeCarousel();
});

onUnmounted(() => {
  pauseCarousel();
});
</script>

<style scoped>
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* Trượt sang trái (Next) */
.slide-left-enter-from {
  opacity: 0;
  transform: translateX(40px);
}
.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-40px);
}

/* Trượt sang phải (Prev) */
.slide-right-enter-from {
  opacity: 0;
  transform: translateX(-40px);
}
.slide-right-leave-to {
  opacity: 0;
  transform: translateX(40px);
}

/* Chuyển màu nền mờ êm ái khi đổi slide */
.fade-bg-enter-active,
.fade-bg-leave-active {
  transition: opacity 0.6s ease;
}
.fade-bg-enter-from,
.fade-bg-leave-to {
  opacity: 0;
}
</style>
<template>
  <div class="min-h-screen flex flex-col bg-slate-50 text-slate-800">
    <header class="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <router-link to="/" class="flex items-center gap-2 text-xl font-bold text-indigo-600">
          <BookOpen class="h-6 w-6" />
          <span>Thư Viện Online</span>
        </router-link>

        <nav class="flex flex-wrap items-center gap-4 text-sm font-medium">
          <router-link
            to="/"
            :class="route.path === '/' ? 'text-indigo-600 font-bold' : 'text-slate-600 hover:text-indigo-600'"
          >
            Trang chủ
          </router-link>
          <router-link
            to="/books"
            :class="route.path.startsWith('/books') ? 'text-indigo-600 font-bold' : 'text-slate-600 hover:text-indigo-600'"
          >
            Kho sách
          </router-link>
          <router-link
            to="/about"
            :class="route.path === '/about' ? 'text-indigo-600 font-bold' : 'text-slate-600 hover:text-indigo-600'"
          >
            Giới thiệu
          </router-link>
          <router-link
            v-if="auth.isReader"
            to="/my-borrows"
            :class="route.path === '/my-borrows' ? 'text-indigo-600 font-bold' : 'text-slate-600 hover:text-indigo-600'"
          >
            Phiếu mượn của tôi
          </router-link>

          <div v-if="auth.isAuthenticated" ref="dropdownRef" class="relative">
            <button
              type="button"
              class="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
              @click="dropdownOpen = !dropdownOpen"
            >
              <span>Xin chào, <strong>{{ displayName }}</strong></span>
              <ChevronDown class="h-4 w-4 text-slate-400" />
            </button>

            <div
              v-if="dropdownOpen"
              class="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg z-50"
            >
              <router-link
                v-if="auth.isReader"
                to="/profile"
                class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                @click="dropdownOpen = false"
              >
                Hồ sơ cá nhân
              </router-link>
              <router-link
                v-if="auth.isStaff"
                to="/admin"
                class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                @click="dropdownOpen = false"
              >
                Trang Quản trị
              </router-link>
              <button
                type="button"
                class="w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                @click="handleLogout"
              >
                Đăng xuất
              </button>
            </div>
          </div>

          <div v-else class="flex items-center gap-2">
            <router-link
              to="/login"
              class="rounded-lg border border-indigo-600 px-3.5 py-1.5 text-indigo-600 hover:bg-indigo-50"
            >
              Đăng nhập
            </router-link>
            <router-link
              to="/register"
              class="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-white hover:bg-indigo-700"
            >
              Đăng ký
            </router-link>
          </div>
        </nav>
      </div>
    </header>

    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
      <router-view />
    </main>

    <footer class="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
      Hệ thống Đăng ký Mượn Sách Online — MEVN Stack
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { BookOpen, ChevronDown } from 'lucide-vue-next';
import { useAuthStore } from '../stores/authStore';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const dropdownOpen = ref(false);
const dropdownRef = ref(null);

const displayName = computed(() => {
  if (!auth.user) return '';
  return auth.isStaff ? auth.user.HoTenNV : `${auth.user.HoLot} ${auth.user.Ten}`;
});

const handleClickOutside = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    dropdownOpen.value = false;
  }
};

watch(
  () => route.fullPath,
  () => {
    dropdownOpen.value = false;
  }
);

onMounted(() => document.addEventListener('click', handleClickOutside));
onUnmounted(() => document.removeEventListener('click', handleClickOutside));

const handleLogout = () => {
  dropdownOpen.value = false;
  auth.logout();
  router.push('/login');
};
</script>

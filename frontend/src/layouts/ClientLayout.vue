<template>
  <div class="min-h-screen flex flex-col bg-slate-100 text-slate-800">
    <header class="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <router-link to="/" class="flex items-center gap-2 text-xl font-bold text-indigo-600">
          <BookOpen class="h-6 w-6" />
          <span>Thư Viện Online</span>
        </router-link>

        <nav class="flex flex-wrap items-center gap-4 text-sm font-medium">
          <router-link
            to="/"
            exact-active-class="text-indigo-600 font-semibold"
            class="text-slate-600 hover:text-indigo-600"
          >
            Trang chủ
          </router-link>
          <router-link
            to="/books"
            active-class="text-indigo-600 font-semibold"
            class="text-slate-600 hover:text-indigo-600"
          >
            Kho sách
          </router-link>
          <router-link
            to="/about"
            active-class="text-indigo-600 font-semibold"
            class="text-slate-600 hover:text-indigo-600"
          >
            Giới thiệu
          </router-link>
          <router-link
            v-if="auth.isReader"
            to="/my-borrows"
            active-class="text-indigo-600 font-semibold"
            class="text-slate-600 hover:text-indigo-600"
          >
            Phiếu mượn của tôi
          </router-link>
          <router-link
            v-if="auth.isReader"
            to="/profile"
            active-class="text-indigo-600 font-semibold"
            class="text-slate-600 hover:text-indigo-600"
          >
            Hồ sơ
          </router-link>
          <router-link
            v-if="auth.isStaff"
            to="/admin"
            class="rounded-lg bg-indigo-50 px-3 py-1.5 text-indigo-700 hover:bg-indigo-100"
          >
            Trang Quản trị
          </router-link>

          <template v-if="auth.isAuthenticated">
            <router-link
              v-if="auth.isReader"
              to="/profile"
              class="hidden text-slate-600 hover:text-indigo-600 sm:inline"
            >
              Xin chào, <strong class="text-slate-700">{{ displayName }}</strong>
            </router-link>
            <span v-else class="hidden text-slate-500 sm:inline">
              Xin chào, <strong class="text-slate-700">{{ displayName }}</strong>
            </span>
            <button
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              @click="handleLogout"
            >
              Đăng xuất
            </button>
          </template>
          <router-link
            v-else
            to="/auth"
            class="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            Đăng nhập / Đăng ký
          </router-link>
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
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { BookOpen } from 'lucide-vue-next';
import { useAuthStore } from '../stores/authStore';

const auth = useAuthStore();
const router = useRouter();

const displayName = computed(() => {
  if (!auth.user) return '';
  return auth.isStaff ? auth.user.HoTenNV : `${auth.user.HoLot} ${auth.user.Ten}`;
});

const handleLogout = () => {
  auth.logout();
  router.push('/auth');
};
</script>

<template>
  <div class="min-h-screen flex flex-col md:flex-row bg-slate-100 text-slate-800">
    <!-- Mobile Top Bar -->
    <div class="flex items-center justify-between bg-slate-900 px-4 py-3 text-white md:hidden">
      <span class="font-bold">Quản Trị Thư Viện</span>
      <button
        type="button"
        class="rounded-lg p-1.5 hover:bg-slate-800"
        @click="mobileMenuOpen = !mobileMenuOpen"
      >
        <Menu class="h-5 w-5" />
      </button>
    </div>

    <!-- Overlay on Mobile -->
    <div
      v-if="mobileMenuOpen"
      class="fixed inset-0 z-30 bg-black/50 md:hidden"
      @click="mobileMenuOpen = false"
    ></div>

    <!-- Sidebar Drawer -->
    <aside
      class="fixed inset-y-0 left-0 z-40 w-64 flex-shrink-0 bg-slate-900 text-slate-200 flex flex-col transform transition-transform md:static md:translate-x-0"
      :class="mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="border-b border-slate-800 px-5 py-4">
        <h1 class="text-lg font-bold text-white">Quản Trị Thư Viện</h1>
        <p class="text-xs text-slate-400 mt-0.5">
          {{ auth.user?.HoTenNV }} ({{ labelOf(CHUC_VU_LABELS, auth.user?.ChucVu) }})
        </p>
      </div>

      <nav class="flex-1 space-y-1 p-3 text-sm">
        <router-link
          to="/admin"
          exact-active-class="bg-indigo-600 text-white"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
        >
          <LayoutDashboard class="h-4 w-4" /> Tổng quan
        </router-link>
        <router-link
          to="/admin/borrows"
          active-class="bg-indigo-600 text-white"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
        >
          <ClipboardList class="h-4 w-4" /> Quản lý Mượn / Trả
        </router-link>
        <router-link
          to="/admin/books"
          active-class="bg-indigo-600 text-white"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
        >
          <BookOpen class="h-4 w-4" /> Quản lý Sách & NXB
        </router-link>
        <router-link
          to="/admin/readers"
          active-class="bg-indigo-600 text-white"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
        >
          <Users class="h-4 w-4" /> Quản lý Độc giả
        </router-link>
        <router-link
          v-if="auth.isAdmin"
          to="/admin/staff"
          active-class="bg-indigo-600 text-white"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
        >
          <UserCog class="h-4 w-4" /> Quản lý Nhân viên
        </router-link>
      </nav>

      <div class="border-t border-slate-800 p-3 space-y-2">
        <router-link
          to="/"
          class="block w-full rounded-lg border border-slate-700 px-3 py-2 text-center text-xs hover:bg-slate-800"
        >
          Về Cổng Độc giả
        </router-link>
        <button
          class="w-full rounded-lg bg-rose-600/90 px-3 py-2 text-xs font-medium text-white hover:bg-rose-600"
          @click="handleLogout"
        >
          Đăng xuất
        </button>
      </div>
    </aside>

    <main class="flex-1 overflow-y-auto p-4 sm:p-6">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  LayoutDashboard,
  ClipboardList,
  BookOpen,
  Users,
  UserCog,
  Menu
} from 'lucide-vue-next';
import { useAuthStore } from '../stores/authStore';
import { CHUC_VU_LABELS, labelOf } from '../utils/labels';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
const mobileMenuOpen = ref(false);

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  }
);

const handleLogout = () => {
  auth.logout();
  router.push('/admin/login');
};
</script>

<!-- frontend/src/layouts/AdminLayout.vue -->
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
      class="fixed inset-y-0 left-0 z-40 w-64 flex-shrink-0 bg-slate-900 text-slate-200 flex flex-col transform transition-all duration-300 md:static md:translate-x-0"
      :class="[
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
        isCollapsed ? 'md:w-20' : 'md:w-64'
      ]"
    >
      <div
        class="flex items-center border-b border-slate-800 px-4 py-4"
        :class="isCollapsed ? 'md:justify-center' : 'justify-between'"
      >
        <div :class="isCollapsed ? 'md:hidden' : 'min-w-0'">
          <h1 class="truncate text-lg font-bold text-white">Quản Trị Thư Viện</h1>
          <p class="truncate text-xs text-slate-400 mt-0.5">
            {{ auth.user?.HoTenNV }} ({{ labelOf(CHUC_VU_LABELS, auth.user?.ChucVu) }})
          </p>
        </div>

        <button
          type="button"
          class="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:inline-flex"
          :title="isCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'"
          @click="toggleCollapse"
        >
          <PanelLeftOpen v-if="isCollapsed" class="h-5 w-5" />
          <PanelLeftClose v-else class="h-5 w-5" />
        </button>
      </div>

      <nav class="flex-1 space-y-1 p-3 text-sm">
        <router-link
          to="/admin"
          exact-active-class="bg-indigo-600 text-white"
          :title="isCollapsed ? 'Tổng quan' : ''"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
          :class="isCollapsed ? 'md:justify-center md:px-0' : ''"
        >
          <LayoutDashboard class="h-4 w-4 shrink-0" />
          <span :class="isCollapsed ? 'md:hidden' : ''">Tổng quan</span>
        </router-link>

        <router-link
          to="/admin/borrows"
          active-class="bg-indigo-600 text-white"
          :title="isCollapsed ? 'Quản lý Mượn / Trả' : ''"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
          :class="isCollapsed ? 'md:justify-center md:px-0' : ''"
        >
          <ClipboardList class="h-4 w-4 shrink-0" />
          <span :class="isCollapsed ? 'md:hidden' : ''">Quản lý Mượn / Trả</span>
        </router-link>

        <router-link
          to="/admin/books"
          active-class="bg-indigo-600 text-white"
          :title="isCollapsed ? 'Quản lý Sách & NXB' : ''"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
          :class="isCollapsed ? 'md:justify-center md:px-0' : ''"
        >
          <BookOpen class="h-4 w-4 shrink-0" />
          <span :class="isCollapsed ? 'md:hidden' : ''">Quản lý Sách & NXB</span>
        </router-link>

        <router-link
          to="/admin/readers"
          active-class="bg-indigo-600 text-white"
          :title="isCollapsed ? 'Quản lý Độc giả' : ''"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
          :class="isCollapsed ? 'md:justify-center md:px-0' : ''"
        >
          <Users class="h-4 w-4 shrink-0" />
          <span :class="isCollapsed ? 'md:hidden' : ''">Quản lý Độc giả</span>
        </router-link>

        <router-link
          v-if="auth.isAdmin"
          to="/admin/staff"
          active-class="bg-indigo-600 text-white"
          :title="isCollapsed ? 'Quản lý Nhân viên' : ''"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-slate-800"
          :class="isCollapsed ? 'md:justify-center md:px-0' : ''"
        >
          <UserCog class="h-4 w-4 shrink-0" />
          <span :class="isCollapsed ? 'md:hidden' : ''">Quản lý Nhân viên</span>
        </router-link>
      </nav>

      <div class="border-t border-slate-800 p-3 space-y-2">
        <router-link
          to="/"
          :title="isCollapsed ? 'Về Cổng Độc giả' : ''"
          class="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs hover:bg-slate-800"
          :class="isCollapsed ? 'md:px-0' : ''"
        >
          <Home class="h-4 w-4 shrink-0" />
          <span :class="isCollapsed ? 'md:hidden' : ''">Về Cổng Độc giả</span>
        </router-link>
        <button
          :title="isCollapsed ? 'Đăng xuất' : ''"
          class="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600/90 px-3 py-2 text-xs font-medium text-white hover:bg-rose-600"
          :class="isCollapsed ? 'md:px-0' : ''"
          @click="handleLogout"
        >
          <LogOut class="h-4 w-4 shrink-0" />
          <span :class="isCollapsed ? 'md:hidden' : ''">Đăng xuất</span>
        </button>
      </div>
    </aside>

    <main class="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6">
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
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Home,
  LogOut
} from 'lucide-vue-next';
import { useAuthStore } from '../stores/authStore';
import { CHUC_VU_LABELS, labelOf } from '../utils/labels';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const mobileMenuOpen = ref(false);
const isCollapsed = ref(localStorage.getItem('adminSidebarCollapsed') === 'true');

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  localStorage.setItem('adminSidebarCollapsed', String(isCollapsed.value));
};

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
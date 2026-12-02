<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <div class="max-w-md text-center">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        <ShieldAlert class="h-8 w-8" />
      </div>
      <p class="mt-4 text-5xl font-extrabold text-slate-900">403</p>
      <h1 class="mt-2 text-xl font-bold text-slate-800">Không có quyền truy cập</h1>
      <p class="mt-2 text-sm text-slate-500">
        Tài khoản của bạn không có quyền truy cập vào trang này.
      </p>
      <router-link
        to="/"
        class="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Về trang chủ
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ShieldAlert } from 'lucide-vue-next';
</script>

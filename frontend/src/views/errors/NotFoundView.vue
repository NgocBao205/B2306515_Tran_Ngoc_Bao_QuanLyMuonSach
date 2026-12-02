<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <div class="max-w-md text-center">
      <p class="text-6xl font-extrabold text-indigo-600">404</p>
      <h1 class="mt-3 text-xl font-bold text-slate-800">Không tìm thấy trang</h1>
      <p class="mt-2 text-sm text-slate-500">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi.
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

<template>
  <div class="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <h1 class="text-xl font-bold text-slate-800">Đăng nhập Độc giả</h1>
    <p class="mt-1 text-xs text-slate-500">Sử dụng số điện thoại đã đăng ký để truy cập cổng thư viện.</p>

    <form class="mt-5 space-y-4" @submit.prevent="handleLogin">
      <div>
        <label class="block text-sm font-medium text-slate-700">Số điện thoại</label>
        <input
          v-model="form.DienThoai"
          type="text"
          required
          placeholder="VD: 0912345678"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Mật khẩu</label>
        <div class="relative mt-1">
          <input
            v-model="form.Password"
            :type="showPassword ? 'text' : 'password'"
            required
            placeholder="Nhập mật khẩu"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="button"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" class="h-4 w-4" />
            <Eye v-else class="h-4 w-4" />
          </button>
        </div>
      </div>

      <p v-if="errorMsg" class="text-sm text-rose-600">{{ errorMsg }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {{ loading ? 'Đang xử lý...' : 'Đăng nhập' }}
      </button>
    </form>

    <p class="mt-4 text-center text-xs text-slate-500">
      Chưa có tài khoản?
      <router-link to="/register" class="font-semibold text-indigo-600 hover:underline">
        Đăng ký độc giả ngay
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { Eye, EyeOff } from 'lucide-vue-next';
import { useAuthStore } from '../../stores/authStore';

const auth = useAuthStore();
const router = useRouter();

const showPassword = ref(false);
const loading = ref(false);
const errorMsg = ref('');
const form = reactive({ DienThoai: '', Password: '' });

const handleLogin = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    await auth.loginDocGia(form);
    router.push('/');
  } catch (err) {
    errorMsg.value = err.message || 'Đăng nhập thất bại.';
  } finally {
    loading.value = false;
  }
};
</script>

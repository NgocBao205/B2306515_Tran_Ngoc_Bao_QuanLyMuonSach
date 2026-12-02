<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
      <div class="text-center">
        <h1 class="text-xl font-bold text-slate-900">Cổng Đăng Nhập Nội Bộ</h1>
        <p class="mt-1 text-xs text-slate-500">Quản Trị Thư Viện — Dành riêng cho Nhân viên</p>
      </div>

      <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="block text-sm font-medium text-slate-700">Mã số nhân viên (MSNV)</label>
          <input
            v-model="form.MSNV"
            type="text"
            required
            placeholder="VD: NV001"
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
          class="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {{ loading ? 'Đang xác thực...' : 'Đăng nhập Quản trị' }}
        </button>
      </form>
    </div>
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
const form = reactive({ MSNV: '', Password: '' });

const handleLogin = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    await auth.loginNhanVien(form);
    router.push('/admin');
  } catch (err) {
    errorMsg.value = err.message || 'Thông tin đăng nhập không đúng.';
  } finally {
    loading.value = false;
  }
};
</script>

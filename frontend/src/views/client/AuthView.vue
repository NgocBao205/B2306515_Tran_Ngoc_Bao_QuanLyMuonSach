<template>
  <div class="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div class="flex border-b border-slate-200 text-sm font-medium">
      <button
        class="flex-1 pb-3 text-center"
        :class="mode === 'login' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'"
        @click="mode = 'login'"
      >
        Đăng nhập
      </button>
      <button
        class="flex-1 pb-3 text-center"
        :class="mode === 'register' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'"
        @click="mode = 'register'"
      >
        Đăng ký Độc giả
      </button>
    </div>

    <form v-if="mode === 'login'" class="mt-5 space-y-4" @submit.prevent="handleLogin">
      <div class="flex gap-4 text-sm">
        <label class="flex items-center gap-1.5">
          <input v-model="loginType" type="radio" value="docgia" /> Độc giả
        </label>
        <label class="flex items-center gap-1.5">
          <input v-model="loginType" type="radio" value="nhanvien" /> Nhân viên
        </label>
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">
          {{ loginType === 'docgia' ? 'Số điện thoại' : 'Mã nhân viên / SĐT' }}
        </label>
        <input
          v-model="loginForm.identifier"
          type="text"
          required
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Mật khẩu</label>
        <input
          v-model="loginForm.Password"
          type="password"
          required
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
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

    <form v-else class="mt-5 space-y-3" @submit.prevent="handleRegister">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-slate-700">Họ lót</label>
          <input v-model="regForm.HoLot" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700">Tên</label>
          <input v-model="regForm.Ten" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-700">Số điện thoại</label>
        <input v-model="regForm.DienThoai" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-700">Mật khẩu</label>
        <input v-model="regForm.Password" type="password" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-700">Địa chỉ</label>
        <input v-model="regForm.DiaChi" type="text" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <p v-if="errorMsg" class="text-sm text-rose-600">{{ errorMsg }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {{ loading ? 'Đang đăng ký...' : 'Tạo tài khoản' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/authStore';

const auth = useAuthStore();
const router = useRouter();

const mode = ref('login');
const loginType = ref('docgia');
const loading = ref(false);
const errorMsg = ref('');

const loginForm = reactive({ identifier: '', Password: '' });
const regForm = reactive({ HoLot: '', Ten: '', DienThoai: '', Password: '', DiaChi: '' });

const handleLogin = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    if (loginType.value === 'docgia') {
      await auth.loginDocGia({ DienThoai: loginForm.identifier, Password: loginForm.Password });
      router.push('/');
    } else {
      await auth.loginNhanVien({ MSNV: loginForm.identifier, Password: loginForm.Password });
      router.push('/admin');
    }
  } catch (err) {
    errorMsg.value = err.message || 'Đăng nhập thất bại.';
  } finally {
    loading.value = false;
  }
};

const handleRegister = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    await auth.registerDocGia(regForm);
    router.push('/');
  } catch (err) {
    errorMsg.value = err.message || 'Đăng ký thất bại.';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <h1 class="text-xl font-bold text-slate-800">Đăng ký tài khoản Độc giả</h1>
    <p class="mt-1 text-xs text-slate-500">Tạo tài khoản để đặt mượn sách trực tuyến.</p>

    <form class="mt-5 space-y-3" @submit.prevent="handleRegister">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-slate-700">Họ lót *</label>
          <input v-model="regForm.HoLot" type="text" required placeholder="VD: Nguyễn Văn" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700">Tên *</label>
          <input v-model="regForm.Ten" type="text" required placeholder="VD: An" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-700">Số điện thoại *</label>
        <input v-model="regForm.DienThoai" type="text" required placeholder="VD: 0912345678" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-700">Mật khẩu *</label>
        <div class="relative mt-1">
          <input
            v-model="regForm.Password"
            :type="showPassword ? 'text' : 'password'"
            required
            placeholder="Nhập mật khẩu"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm"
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
        <p class="mt-1 text-[11px] text-slate-400">Tối thiểu 8 ký tự</p>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-slate-700">Ngày sinh</label>
          <input v-model="regForm.NgaySinh" type="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700">Giới tính</label>
          <select v-model="regForm.Phai" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
            <option value="Khác">Khác</option>
          </select>
        </div>
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-700">Địa chỉ</label>
        <input v-model="regForm.DiaChi" type="text" placeholder="VD: Ninh Kiều, Cần Thơ" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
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

    <p class="mt-4 text-center text-xs text-slate-500">
      Đã có tài khoản?
      <router-link to="/login" class="font-semibold text-indigo-600 hover:underline">
        Đăng nhập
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
const regForm = reactive({
  HoLot: '',
  Ten: '',
  DienThoai: '',
  Password: '',
  NgaySinh: '',
  Phai: 'Nam',
  DiaChi: ''
});

const handleRegister = async () => {
  errorMsg.value = '';
  if (!regForm.HoLot.trim() || !regForm.Ten.trim()) {
    errorMsg.value = 'Vui lòng nhập đầy đủ họ và tên.';
    return;
  }
  if (!/^(0[3|5|7|8|9])+([0-9]{8})$/.test(regForm.DienThoai.trim())) {
    errorMsg.value = 'Số điện thoại không hợp lệ (gồm 10 số Việt Nam).';
    return;
  }
  if (regForm.Password.length < 8) {
    errorMsg.value = 'Mật khẩu phải có ít nhất 8 ký tự.';
    return;
  }

  loading.value = true;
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

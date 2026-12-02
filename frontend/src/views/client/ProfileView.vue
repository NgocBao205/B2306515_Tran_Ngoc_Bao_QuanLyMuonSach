<template>
  <div class="mx-auto max-w-2xl space-y-6">
    <h1 class="text-2xl font-bold text-slate-800">Hồ sơ cá nhân</h1>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
        <div>
          <p class="text-xs text-slate-500">Mã độc giả</p>
          <p class="font-mono font-bold text-indigo-600">{{ auth.user?.MaDocGia }}</p>
        </div>
        <div>
          <p class="text-xs text-slate-500">Trạng thái</p>
          <p class="font-semibold">{{ labelOf(TRANG_THAI_TAI_KHOAN_LABELS, auth.user?.TrangThaiTaiKhoan) }}</p>
        </div>
        <div>
          <p class="text-xs text-slate-500">Đang mượn</p>
          <p class="font-semibold">{{ auth.user?.SoSachDangMuon || 0 }}/3</p>
        </div>
        <div>
          <p class="text-xs text-slate-500">Nợ phạt</p>
          <p class="font-semibold text-rose-600">{{ formatCurrency(auth.user?.TongNoPhat) }}</p>
        </div>
      </div>

      <form class="mt-6 space-y-4" @submit.prevent="handleUpdate">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="block text-xs font-medium text-slate-700">Họ lót</label>
            <input v-model="form.HoLot" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700">Tên</label>
            <input v-model="form.Ten" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="block text-xs font-medium text-slate-700">Số điện thoại (Tên đăng nhập)</label>
            <input
              :value="auth.user?.DienThoai || ''"
              type="text"
              disabled
              class="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700">Ngày sinh</label>
            <input
              v-model="form.NgaySinh"
              type="date"
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="block text-xs font-medium text-slate-700">Giới tính</label>
            <select v-model="form.Phai" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700">Địa chỉ</label>
            <input v-model="form.DiaChi" type="text" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div class="border-t border-slate-200 pt-4">
          <p class="text-sm font-semibold text-slate-700">Đổi mật khẩu (bỏ trống nếu không đổi)</p>
          <div class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              v-model="form.currentPassword"
              type="password"
              placeholder="Mật khẩu hiện tại"
              class="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              v-model="form.newPassword"
              type="password"
              placeholder="Mật khẩu mới"
              class="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="saving"
            class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 active:scale-95 transition"
          >
            {{ saving ? 'Đang lưu...' : 'Lưu thay đổi' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Sách yêu thích của tôi -->
    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-lg font-bold text-slate-800">Sách yêu thích của tôi ({{ favoriteBooks.length }})</h2>
      <div v-if="favoriteBooks.length === 0" class="mt-3 text-sm text-slate-500">
        Bạn chưa thả tim quyển sách nào.
      </div>
      <div v-else class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <router-link
          v-for="b in favoriteBooks"
          :key="b._id"
          :to="`/books/${b._id}`"
          class="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:border-indigo-300 hover:bg-indigo-50/30 transition"
        >
          <img v-if="b.AnhBia" :src="b.AnhBia" :alt="b.TenSach" class="h-14 w-10 rounded object-cover flex-shrink-0" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-bold text-slate-800">{{ b.TenSach }}</p>
            <p class="text-xs text-slate-500">{{ b.TheLoai?.TenTheLoai || 'Chưa phân loại' }}</p>
          </div>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useAuthStore } from '../../stores/authStore';
import axiosClient from '../../api/axiosClient';
import { TRANG_THAI_TAI_KHOAN_LABELS, labelOf } from '../../utils/labels';
import { showToast } from '../../utils/toast';

const auth = useAuthStore();
const saving = ref(false);
const favoriteBooks = ref([]);

const form = reactive({
  HoLot: '',
  Ten: '',
  NgaySinh: '',
  Phai: 'Nam',
  DiaChi: '',
  currentPassword: '',
  newPassword: ''
});

const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const syncForm = () => {
  if (!auth.user) return;
  form.HoLot = auth.user.HoLot || '';
  form.Ten = auth.user.Ten || '';
  form.NgaySinh = auth.user.NgaySinh ? new Date(auth.user.NgaySinh).toISOString().slice(0, 10) : '';
  form.Phai = auth.user.Phai || 'Nam';
  form.DiaChi = auth.user.DiaChi || '';
};

const handleUpdate = async () => {
  saving.value = true;
  try {
    const res = await axiosClient.put('/auth/profile', form);
    auth.user = res.user;
    localStorage.setItem('user', JSON.stringify(res.user));
    form.currentPassword = '';
    form.newPassword = '';
    showToast(res.message);
  } catch (err) {
    showToast(err.message || 'Lỗi cập nhật hồ sơ.', 'error');
  } finally {
    saving.value = false;
  }
};

onMounted(async () => {
  await auth.fetchMe();
  syncForm();
  try {
    favoriteBooks.value = await axiosClient.get('/docgia/yeu-thich');
  } catch {
    favoriteBooks.value = [];
  }
});
</script>

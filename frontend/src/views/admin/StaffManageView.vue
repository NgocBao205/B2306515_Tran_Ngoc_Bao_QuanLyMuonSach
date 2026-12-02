<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-slate-800">Quản lý Nhân viên</h1>
      <button
        class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        @click="openCreate"
      >
        {{ showForm ? 'Đóng' : '+ Thêm nhân viên' }}
      </button>
    </div>

    <form
      v-if="showForm"
      class="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3"
      @submit.prevent="handleSubmit"
    >
      <div>
        <label class="block text-xs font-medium text-slate-700 mb-1">Họ tên *</label>
        <input v-model="form.HoTenNV" type="text" placeholder="Nhập họ tên" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-medium text-slate-700 mb-1">Số điện thoại *</label>
        <input v-model="form.SoDienThoai" type="text" placeholder="Nhập SĐT" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-medium text-slate-700 mb-1">
          {{ editingId ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu *' }}
        </label>
        <input
          v-model="form.Password"
          type="password"
          placeholder="Nhập mật khẩu"
          :required="!editingId"
          class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label class="block text-xs font-medium text-slate-700 mb-1">Chức vụ</label>
        <select v-model="form.ChucVu" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="ThuThu">Thủ thư</option>
          <option value="QuanLy">Quản lý</option>
        </select>
      </div>
      <div class="sm:col-span-2">
        <label class="block text-xs font-medium text-slate-700 mb-1">Địa chỉ</label>
        <input v-model="form.DiaChi" type="text" placeholder="Nhập địa chỉ" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div class="sm:col-span-3 flex justify-end gap-2">
        <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm" @click="showForm = false">Hủy</button>
        <button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
          {{ editingId ? 'Cập nhật' : 'Lưu nhân viên' }}
        </button>
      </div>
    </form>

    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">MSNV</th>
            <th class="px-4 py-3">Họ tên</th>
            <th class="px-4 py-3">Chức vụ</th>
            <th class="px-4 py-3">Số điện thoại</th>
            <th class="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-if="loading">
            <td colspan="5" class="py-8 text-center text-slate-500">Đang tải dữ liệu...</td>
          </tr>
          <tr v-else-if="staffList.length === 0">
            <td colspan="5" class="py-8 text-center text-slate-500">Chưa có nhân viên nào.</td>
          </tr>
          <tr v-else v-for="nv in staffList" :key="nv._id">
            <td class="px-4 py-3 font-mono text-xs">{{ nv.MSNV }}</td>
            <td class="px-4 py-3 font-medium">{{ nv.HoTenNV }}</td>
            <td class="px-4 py-3">{{ labelOf(CHUC_VU_LABELS, nv.ChucVu) }}</td>
            <td class="px-4 py-3">{{ nv.SoDienThoai }}</td>
            <td class="px-4 py-3 text-right space-x-2">
              <button
                class="rounded bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                @click="openEdit(nv)"
              >
                Sửa
              </button>
              <button
                class="rounded bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                @click="confirmDelete(nv)"
              >
                Xóa
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ConfirmModal
      :show="deleteModal.show"
      title="Xác nhận xóa nhân viên"
      :message="`Bạn có chắc muốn xóa nhân viên ${deleteModal.name}?`"
      confirm-text="Xác nhận xóa"
      :danger="true"
      @cancel="deleteModal.show = false"
      @confirm="executeDelete"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import axiosClient from '../../api/axiosClient';
import { CHUC_VU_LABELS, labelOf } from '../../utils/labels';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { showToast } from '../../utils/toast';

const staffList = ref([]);
const loading = ref(false);
const showForm = ref(false);
const editingId = ref(null);
const form = reactive({
  HoTenNV: '',
  SoDienThoai: '',
  Password: '',
  ChucVu: 'ThuThu',
  DiaChi: ''
});

const deleteModal = reactive({
  show: false,
  id: null,
  name: ''
});

const loadStaff = async () => {
  loading.value = true;
  try {
    staffList.value = await axiosClient.get('/nhanvien');
  } finally {
    loading.value = false;
  }
};

const openCreate = () => {
  if (showForm.value && !editingId.value) {
    showForm.value = false;
    return;
  }
  editingId.value = null;
  Object.assign(form, { HoTenNV: '', SoDienThoai: '', Password: '', ChucVu: 'ThuThu', DiaChi: '' });
  showForm.value = true;
};

const openEdit = (nv) => {
  editingId.value = nv._id;
  Object.assign(form, {
    HoTenNV: nv.HoTenNV,
    SoDienThoai: nv.SoDienThoai,
    Password: '',
    ChucVu: nv.ChucVu,
    DiaChi: nv.DiaChi || ''
  });
  showForm.value = true;
};

const handleSubmit = async () => {
  try {
    if (editingId.value) {
      const payload = { ...form };
      if (!payload.Password) delete payload.Password;
      const res = await axiosClient.put(`/nhanvien/${editingId.value}`, payload);
      showToast(res.message || 'Cập nhật nhân viên thành công.');
    } else {
      const res = await axiosClient.post('/nhanvien', form);
      showToast(res.message || 'Thêm nhân viên thành công.');
    }
    showForm.value = false;
    await loadStaff();
  } catch (err) {
    showToast(err.message || 'Lỗi lưu thông tin nhân viên.', 'error');
  }
};

const confirmDelete = (nv) => {
  deleteModal.id = nv._id;
  deleteModal.name = nv.HoTenNV;
  deleteModal.show = true;
};

const executeDelete = async () => {
  deleteModal.show = false;
  try {
    const res = await axiosClient.delete(`/nhanvien/${deleteModal.id}`);
    showToast(res.message || 'Xóa nhân viên thành công.');
    await loadStaff();
  } catch (err) {
    showToast(err.message || 'Không thể xóa nhân viên.', 'error');
  }
};

onMounted(loadStaff);
</script>

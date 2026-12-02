<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div class="flex items-center gap-3">
        <h1 class="text-2xl font-bold text-slate-800">Quản lý Sách & NXB</h1>
        <div class="flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-medium">
          <button
            class="rounded-md px-3 py-1.5"
            :class="activeTab === 'books' ? 'bg-indigo-600 text-white' : 'text-slate-600'"
            @click="activeTab = 'books'"
          >
            Đầu sách
          </button>
          <button
            class="rounded-md px-3 py-1.5"
            :class="activeTab === 'publishers' ? 'bg-indigo-600 text-white' : 'text-slate-600'"
            @click="activeTab = 'publishers'"
          >
            Nhà xuất bản
          </button>
        </div>
      </div>

      <button
        v-if="activeTab === 'books'"
        class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        @click="openCreateBook"
      >
        {{ showBookForm ? 'Đóng form' : '+ Thêm đầu sách' }}
      </button>
      <button
        v-else
        class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        @click="openCreateNXB"
      >
        {{ showNXBForm ? 'Đóng form' : '+ Thêm NXB' }}
      </button>
    </div>

    <!-- TAB SÁCH -->
    <template v-if="activeTab === 'books'">
      <form
        v-if="showBookForm"
        class="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3"
        @submit.prevent="handleSaveBook"
      >
        <input v-model="bookForm.TenSach" type="text" placeholder="Tên sách *" required class="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input v-model.number="bookForm.DonGia" type="number" placeholder="Đơn giá *" required class="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input
          v-if="!editingBookId"
          v-model.number="bookForm.SoQuyen"
          type="number"
          min="0"
          placeholder="Số quyển *"
          required
          class="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select v-model="bookForm.MaNXB" required class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">Chọn Nhà xuất bản *</option>
          <option v-for="nxb in bookStore.publishers" :key="nxb._id" :value="nxb._id">{{ nxb.TenNXB }}</option>
        </select>
        <input v-model="bookForm.NguonGocTacGia" type="text" placeholder="Tác giả" class="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input v-model.number="bookForm.NamXuatBan" type="number" placeholder="Năm xuất bản" class="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input v-model="bookForm.AnhBia" type="url" placeholder="URL ảnh bìa (tùy chọn)" class="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-3" />
        <textarea v-model="bookForm.MoTa" rows="2" placeholder="Mô tả tóm tắt nội dung sách..." class="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-3"></textarea>
        <div class="sm:col-span-3 flex justify-end gap-2">
          <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm" @click="showBookForm = false">Hủy</button>
          <button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
            {{ editingBookId ? 'Cập nhật sách' : 'Lưu đầu sách' }}
          </button>
        </div>
      </form>

      <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th class="px-4 py-3">Mã sách</th>
              <th class="px-4 py-3">Tên sách</th>
              <th class="px-4 py-3">NXB</th>
              <th class="px-4 py-3">Đơn giá</th>
              <th class="px-4 py-3">Kho</th>
              <th class="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="b in bookStore.books" :key="b._id">
              <td class="px-4 py-3 font-mono text-xs">{{ b.MaSach }}</td>
              <td class="px-4 py-3 font-medium text-slate-800">{{ b.TenSach }}</td>
              <td class="px-4 py-3 text-slate-600">{{ b.MaNXB?.TenNXB }}</td>
              <td class="px-4 py-3">{{ formatCurrency(b.DonGia) }}</td>
              <td class="px-4 py-3">{{ b.SoQuyenKhaDung }} / {{ b.SoQuyen }}</td>
              <td class="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                <button
                  class="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                  @click="openCopiesModal(b)"
                >
                  Bản sao ({{ b.BanSao?.length || 0 }})
                </button>
                <button
                  class="rounded bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                  @click="openEditBook(b)"
                >
                  Sửa
                </button>
                <button
                  class="rounded bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  @click="handleDeleteBook(b._id)"
                >
                  Xóa
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- TAB NHÀ XUẤT BẢN -->
    <template v-else>
      <form
        v-if="showNXBForm"
        class="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2"
        @submit.prevent="handleSaveNXB"
      >
        <input v-model="nxbForm.TenNXB" type="text" placeholder="Tên nhà xuất bản *" required class="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input v-model="nxbForm.DiaChi" type="text" placeholder="Địa chỉ" class="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <div class="sm:col-span-2 flex justify-end gap-2">
          <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm" @click="showNXBForm = false">Hủy</button>
          <button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
            {{ editingNXBId ? 'Cập nhật NXB' : 'Lưu NXB' }}
          </button>
        </div>
      </form>

      <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th class="px-4 py-3">Mã NXB</th>
              <th class="px-4 py-3">Tên NXB</th>
              <th class="px-4 py-3">Địa chỉ</th>
              <th class="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="nxb in bookStore.publishers" :key="nxb._id">
              <td class="px-4 py-3 font-mono text-xs">{{ nxb.MaNXB }}</td>
              <td class="px-4 py-3 font-medium">{{ nxb.TenNXB }}</td>
              <td class="px-4 py-3 text-slate-600">{{ nxb.DiaChi || '-' }}</td>
              <td class="px-4 py-3 text-right space-x-2">
                <button
                  class="rounded bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                  @click="openEditNXB(nxb)"
                >
                  Sửa
                </button>
                <button
                  class="rounded bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  @click="handleDeleteNXB(nxb._id)"
                >
                  Xóa
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- MODAL QUẢN LÝ BẢN SAO -->
    <div v-if="selectedBookForCopies" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl max-h-[85vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-bold text-slate-800">Quản lý Bản sao: {{ selectedBookForCopies.TenSach }}</h3>
            <p class="text-xs text-slate-500">Mã sách: {{ selectedBookForCopies.MaSach }}</p>
          </div>
          <div class="flex gap-2">
            <button
              class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              @click="handleAddCopy(selectedBookForCopies._id)"
            >
              +1 Bản sao
            </button>
            <button
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              @click="selectedBookForCopies = null"
            >
              Đóng
            </button>
          </div>
        </div>

        <table class="mt-4 w-full text-left text-xs">
          <thead class="border-b border-slate-200 text-slate-500 uppercase">
            <tr>
              <th class="py-2 pr-3">Mã bản sao</th>
              <th class="py-2 pr-3">Tình trạng vật lý</th>
              <th class="py-2 pr-3">Trạng thái lưu thông</th>
              <th class="py-2 pr-3">Ghi chú</th>
              <th class="py-2 text-right">Lưu</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="copy in selectedBookForCopies.BanSao" :key="copy.MaBanSao">
              <td class="py-2 pr-3 font-mono font-medium">{{ copy.MaBanSao }}</td>
              <td class="py-2 pr-3">
                <select v-model="copy.TinhTrangVatLy" class="rounded border border-slate-300 px-2 py-1">
                  <option value="Moi">Mới</option>
                  <option value="Tot">Tốt</option>
                  <option value="RachNhe">Rách nhẹ</option>
                  <option value="HuHongNang">Hư hỏng nặng</option>
                  <option value="DaMat">Đã mất</option>
                </select>
              </td>
              <td class="py-2 pr-3">
                <select v-model="copy.TrangThaiLuuThong" class="rounded border border-slate-300 px-2 py-1">
                  <option value="SanSang">Sẵn sàng</option>
                  <option value="DaDatCho">Đã đặt chỗ</option>
                  <option value="DangMuon">Đang mượn</option>
                  <option value="BaoTri">Bảo trì</option>
                  <option value="NgungLuuThong">Ngừng lưu thông</option>
                </select>
              </td>
              <td class="py-2 pr-3">
                <input v-model="copy.GhiChuVatLy" type="text" class="w-full rounded border border-slate-300 px-2 py-1" />
              </td>
              <td class="py-2 text-right">
                <button
                  class="rounded bg-emerald-600 px-2.5 py-1 text-white hover:bg-emerald-700"
                  @click="handleUpdateCopy(selectedBookForCopies._id, copy)"
                >
                  Lưu
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useBookStore } from '../../stores/bookStore';
import axiosClient from '../../api/axiosClient';

const bookStore = useBookStore();
const activeTab = ref('books');

const showBookForm = ref(false);
const editingBookId = ref(null);
const bookForm = reactive({
  TenSach: '',
  DonGia: 50000,
  SoQuyen: 3,
  MaNXB: '',
  NguonGocTacGia: '',
  NamXuatBan: 2024,
  AnhBia: '',
  MoTa: ''
});

const showNXBForm = ref(false);
const editingNXBId = ref(null);
const nxbForm = reactive({ TenNXB: '', DiaChi: '' });

const selectedBookForCopies = ref(null);

const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const openCreateBook = () => {
  if (showBookForm.value && !editingBookId.value) {
    showBookForm.value = false;
    return;
  }
  editingBookId.value = null;
  Object.assign(bookForm, { TenSach: '', DonGia: 50000, SoQuyen: 3, MaNXB: '', NguonGocTacGia: '', NamXuatBan: 2024, AnhBia: '', MoTa: '' });
  showBookForm.value = true;
};

const openEditBook = (b) => {
  editingBookId.value = b._id;
  Object.assign(bookForm, {
    TenSach: b.TenSach,
    DonGia: b.DonGia,
    SoQuyen: b.SoQuyen,
    MaNXB: b.MaNXB?._id || b.MaNXB || '',
    NguonGocTacGia: b.NguonGocTacGia || '',
    NamXuatBan: b.NamXuatBan || 2024,
    AnhBia: b.AnhBia || '',
    MoTa: b.MoTa || ''
  });
  showBookForm.value = true;
};

const handleSaveBook = async () => {
  if (editingBookId.value) {
    await bookStore.updateBook(editingBookId.value, bookForm);
  } else {
    await bookStore.createBook(bookForm);
  }
  showBookForm.value = false;
  await bookStore.fetchBooks({ limit: 50 });
};

const handleDeleteBook = async (id) => {
  if (!confirm('Xác nhận xóa đầu sách này?')) return;
  await bookStore.deleteBook(id);
  await bookStore.fetchBooks({ limit: 50 });
};

const openCopiesModal = (b) => {
  selectedBookForCopies.value = JSON.parse(JSON.stringify(b));
};

const handleAddCopy = async (id) => {
  const res = await bookStore.addCopies(id, { soLuongThem: 1 });
  selectedBookForCopies.value = res.data;
  await bookStore.fetchBooks({ limit: 50 });
};

const handleUpdateCopy = async (bookId, copy) => {
  const res = await bookStore.updateCopy(bookId, copy.MaBanSao, {
    TinhTrangVatLy: copy.TinhTrangVatLy,
    TrangThaiLuuThong: copy.TrangThaiLuuThong,
    GhiChuVatLy: copy.GhiChuVatLy
  });
  selectedBookForCopies.value = res.data;
  await bookStore.fetchBooks({ limit: 50 });
};

const openCreateNXB = () => {
  if (showNXBForm.value && !editingNXBId.value) {
    showNXBForm.value = false;
    return;
  }
  editingNXBId.value = null;
  Object.assign(nxbForm, { TenNXB: '', DiaChi: '' });
  showNXBForm.value = true;
};

const openEditNXB = (nxb) => {
  editingNXBId.value = nxb._id;
  Object.assign(nxbForm, { TenNXB: nxb.TenNXB, DiaChi: nxb.DiaChi || '' });
  showNXBForm.value = true;
};

const handleSaveNXB = async () => {
  if (editingNXBId.value) {
    await axiosClient.put(`/nhaxuatban/${editingNXBId.value}`, nxbForm);
  } else {
    await axiosClient.post('/nhaxuatban', nxbForm);
  }
  showNXBForm.value = false;
  await bookStore.fetchPublishers();
};

const handleDeleteNXB = async (id) => {
  if (!confirm('Xác nhận xóa nhà xuất bản này?')) return;
  await axiosClient.delete(`/nhaxuatban/${id}`);
  await bookStore.fetchPublishers();
};

onMounted(() => {
  bookStore.fetchPublishers();
  bookStore.fetchBooks({ limit: 50 });
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div class="flex flex-wrap items-center gap-3">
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
          <button
            class="rounded-md px-3 py-1.5"
            :class="activeTab === 'categories' ? 'bg-indigo-600 text-white' : 'text-slate-600'"
            @click="activeTab = 'categories'"
          >
            Thể loại
          </button>
        </div>

        <div v-if="activeTab === 'books'" class="flex items-center gap-1.5">
          <input
            v-model="searchBook"
            type="text"
            placeholder="Tìm mã sách, tên sách..."
            class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
            @keyup.enter="fetchAdminBooks"
          />
          <button
            class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            @click="fetchAdminBooks"
          >
            Tìm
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
        v-else-if="activeTab === 'publishers'"
        class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        @click="openCreateNXB"
      >
        {{ showNXBForm ? 'Đóng form' : '+ Thêm NXB' }}
      </button>
      <button
        v-else
        class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        @click="openCreateCat"
      >
        {{ showCatForm ? 'Đóng form' : '+ Thêm Thể loại' }}
      </button>
    </div>

    <!-- TAB SÁCH -->
    <template v-if="activeTab === 'books'">
      <form
        v-if="showBookForm"
        class="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3"
        @submit.prevent="handleSaveBook"
      >
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Tên sách *</label>
          <input v-model="bookForm.TenSach" type="text" placeholder="Nhập tên sách" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Đơn giá (VNĐ) *</label>
          <input v-model.number="bookForm.DonGia" type="number" placeholder="VD: 50000" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div v-if="!editingBookId">
          <label class="block text-xs font-medium text-slate-700 mb-1">Số quyển *</label>
          <input v-model.number="bookForm.SoQuyen" type="number" min="0" placeholder="VD: 3" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Nhà xuất bản *</label>
          <select v-model="bookForm.MaNXB" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">Chọn Nhà xuất bản *</option>
            <option v-for="nxb in bookStore.publishers" :key="nxb._id" :value="nxb._id">{{ nxb.TenNXB }}</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Tác giả / Nguồn gốc</label>
          <input v-model="bookForm.NguonGocTacGia" type="text" placeholder="Tên tác giả" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Năm xuất bản</label>
          <input v-model.number="bookForm.NamXuatBan" type="number" placeholder="VD: 2024" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Thể loại *</label>
          <select v-model="bookForm.TheLoai" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">Chọn Thể loại *</option>
            <option v-for="c in bookStore.categories" :key="c._id" :value="c._id">{{ c.TenTheLoai }}</option>
          </select>
        </div>
        <div class="sm:col-span-3">
          <label class="block text-xs font-medium text-slate-700 mb-1">URL ảnh bìa (tùy chọn)</label>
          <input v-model="bookForm.AnhBia" type="url" placeholder="https://..." class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div class="sm:col-span-3">
          <label class="block text-xs font-medium text-slate-700 mb-1">Mô tả tóm tắt nội dung</label>
          <textarea v-model="bookForm.MoTa" rows="2" placeholder="Nhập mô tả..." class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>
        </div>
        <div class="sm:col-span-3 flex justify-end gap-2">
          <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm" @click="showBookForm = false">Hủy</button>
          <button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
            {{ editingBookId ? 'Cập nhật sách' : 'Lưu đầu sách' }}
          </button>
        </div>
      </form>

      <!-- frontend/src/views/admin/BookManageView.vue (Phần bảng danh sách đầu sách) -->
      <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th class="px-4 py-3 whitespace-nowrap">Mã sách</th>
              <th class="px-4 py-3">Tên sách</th>
              <th class="px-4 py-3 whitespace-nowrap">Thể loại</th>
              <th class="px-4 py-3 whitespace-nowrap">NXB</th>
              <th class="px-4 py-3 whitespace-nowrap">Đơn giá</th>
              <th class="px-4 py-3 text-center whitespace-nowrap">Kho</th>
              <th class="px-4 py-3 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="bookStore.loading">
              <td colspan="7" class="py-8 text-center text-slate-500">Đang tải dữ liệu...</td>
            </tr>
            <tr v-else-if="bookStore.books.length === 0">
              <td colspan="7" class="py-8 text-center text-slate-500">Không có đầu sách nào phù hợp.</td>
            </tr>
            <tr v-else v-for="b in bookStore.books" :key="b._id" class="align-middle">
              <td class="px-4 py-3 font-mono text-xs whitespace-nowrap">{{ b.MaSach }}</td>
              <td class="px-4 py-3 font-medium text-slate-800">{{ b.TenSach }}</td>
              <td class="px-4 py-3 text-slate-600">{{ b.TheLoai?.TenTheLoai || '-' }}</td>
              <td class="px-4 py-3 text-slate-600">{{ b.MaNXB?.TenNXB }}</td>
              <td class="px-4 py-3 whitespace-nowrap">{{ formatCurrency(b.DonGia) }}</td>
              <td class="px-4 py-3 text-center whitespace-nowrap">
                <span
                  class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="b.SoQuyenKhaDung > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
                >
                  {{ b.SoQuyenKhaDung }} / {{ b.SoQuyen }}
                </span>
              </td>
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
                  @click="confirmDelete('book', b._id, b.TenSach)"
                >
                  Xóa
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="bookStore.pagination.totalPages > 1"
        class="flex flex-wrap items-center justify-center gap-2 pt-2"
      >
        <button
          :disabled="bookStore.pagination.page <= 1"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          @click="fetchAdminBooks(bookStore.pagination.page - 1)"
        >
          Trang trước
        </button>
        <button
          v-for="p in bookStore.pagination.totalPages"
          :key="p"
          class="rounded-lg px-3 py-1.5 text-sm font-medium"
          :class="
            p === bookStore.pagination.page
              ? 'bg-indigo-600 text-white'
              : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
          "
          @click="fetchAdminBooks(p)"
        >
          {{ p }}
        </button>
        <button
          :disabled="bookStore.pagination.page >= bookStore.pagination.totalPages"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          @click="fetchAdminBooks(bookStore.pagination.page + 1)"
        >
          Trang sau
        </button>
      </div>
    </template>

    <!-- TAB NHÀ XUẤT BẢN -->
    <template v-else-if="activeTab === 'publishers'">
      <form
        v-if="showNXBForm"
        class="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2"
        @submit.prevent="handleSaveNXB"
      >
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Tên nhà xuất bản *</label>
          <input v-model="nxbForm.TenNXB" type="text" placeholder="Nhập tên NXB" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Địa chỉ</label>
          <input v-model="nxbForm.DiaChi" type="text" placeholder="Nhập địa chỉ" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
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
            <tr v-if="bookStore.publishers.length === 0">
              <td colspan="4" class="py-8 text-center text-slate-500">Chưa có nhà xuất bản nào.</td>
            </tr>
            <tr v-else v-for="nxb in bookStore.publishers" :key="nxb._id">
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
                  @click="confirmDelete('nxb', nxb._id, nxb.TenNXB)"
                >
                  Xóa
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- TAB THỂ LOẠI -->
    <template v-else>
      <form
        v-if="showCatForm"
        class="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2"
        @submit.prevent="handleSaveCat"
      >
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Tên thể loại *</label>
          <input v-model="catForm.TenTheLoai" type="text" placeholder="Nhập tên thể loại" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Mô tả</label>
          <input v-model="catForm.MoTa" type="text" placeholder="Mô tả ngắn" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div class="sm:col-span-2 flex justify-end gap-2">
          <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm" @click="showCatForm = false">Hủy</button>
          <button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
            {{ editingCatId ? 'Cập nhật Thể loại' : 'Lưu Thể loại' }}
          </button>
        </div>
      </form>

      <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th class="px-4 py-3">Mã TL</th>
              <th class="px-4 py-3">Tên thể loại</th>
              <th class="px-4 py-3">Mô tả</th>
              <th class="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="bookStore.categories.length === 0">
              <td colspan="4" class="py-8 text-center text-slate-500">Chưa có thể loại nào.</td>
            </tr>
            <tr v-else v-for="c in bookStore.categories" :key="c._id">
              <td class="px-4 py-3 font-mono text-xs">{{ c.MaTheLoai }}</td>
              <td class="px-4 py-3 font-medium">{{ c.TenTheLoai }}</td>
              <td class="px-4 py-3 text-slate-600">{{ c.MoTa || '-' }}</td>
              <td class="px-4 py-3 text-right space-x-2">
                <button
                  class="rounded bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                  @click="openEditCat(c)"
                >
                  Sửa
                </button>
                <button
                  class="rounded bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  @click="confirmDelete('cat', c._id, c.TenTheLoai)"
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

    <ConfirmModal
      :show="deleteModal.show"
      :title="deleteModal.title"
      :message="deleteModal.message"
      confirm-text="Xác nhận xóa"
      :danger="true"
      @cancel="deleteModal.show = false"
      @confirm="executeDelete"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useBookStore } from '../../stores/bookStore';
import axiosClient from '../../api/axiosClient';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { showToast } from '../../utils/toast';

const bookStore = useBookStore();
const activeTab = ref('books');
const searchBook = ref('');

const showBookForm = ref(false);
const editingBookId = ref(null);
const bookForm = reactive({
  TenSach: '',
  DonGia: 50000,
  SoQuyen: 3,
  MaNXB: '',
  NguonGocTacGia: '',
  TheLoai: 'Tổng hợp',
  NamXuatBan: 2024,
  AnhBia: '',
  MoTa: ''
});

const showNXBForm = ref(false);
const editingNXBId = ref(null);
const nxbForm = reactive({ TenNXB: '', DiaChi: '' });

const showCatForm = ref(false);
const editingCatId = ref(null);
const catForm = reactive({ TenTheLoai: '', MoTa: '' });

const selectedBookForCopies = ref(null);

const deleteModal = reactive({
  show: false,
  type: '',
  id: null,
  title: '',
  message: ''
});

const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const fetchAdminBooks = (page = 1) => {
  bookStore.fetchBooks({
    search: searchBook.value || undefined,
    page,
    limit: 12
  });
};

const openCreateBook = () => {
  if (showBookForm.value && !editingBookId.value) {
    showBookForm.value = false;
    return;
  }
  editingBookId.value = null;
  Object.assign(bookForm, { TenSach: '', DonGia: 50000, SoQuyen: 3, MaNXB: '', NguonGocTacGia: '', TheLoai: '', NamXuatBan: 2024, AnhBia: '', MoTa: '' });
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
    TheLoai: b.TheLoai?._id || b.TheLoai || '',
    NamXuatBan: b.NamXuatBan || 2024,
    AnhBia: b.AnhBia || '',
    MoTa: b.MoTa || ''
  });
  showBookForm.value = true;
};

const handleSaveBook = async () => {
  try {
    const res = editingBookId.value
      ? await bookStore.updateBook(editingBookId.value, bookForm)
      : await bookStore.createBook(bookForm);
    showToast(res.message || 'Lưu đầu sách thành công.');
    showBookForm.value = false;
    await fetchAdminBooks();
  } catch (err) {
    showToast(err.message || 'Lỗi lưu đầu sách.', 'error');
  }
};

const openCopiesModal = (b) => {
  selectedBookForCopies.value = JSON.parse(JSON.stringify(b));
};

const handleAddCopy = async (id) => {
  try {
    const res = await bookStore.addCopies(id, { soLuongThem: 1 });
    selectedBookForCopies.value = res.data;
    showToast(res.message || 'Đã thêm bản sao.');
    await fetchAdminBooks();
  } catch (err) {
    showToast(err.message || 'Lỗi thêm bản sao.', 'error');
  }
};

const handleUpdateCopy = async (bookId, copy) => {
  try {
    const res = await bookStore.updateCopy(bookId, copy.MaBanSao, {
      TinhTrangVatLy: copy.TinhTrangVatLy,
      TrangThaiLuuThong: copy.TrangThaiLuuThong,
      GhiChuVatLy: copy.GhiChuVatLy
    });
    selectedBookForCopies.value = res.data;
    showToast(res.message || 'Cập nhật bản sao thành công.');
    await fetchAdminBooks();
  } catch (err) {
    showToast(err.message || 'Lỗi cập nhật bản sao.', 'error');
  }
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
  try {
    const res = editingNXBId.value
      ? await axiosClient.put(`/nhaxuatban/${editingNXBId.value}`, nxbForm)
      : await axiosClient.post('/nhaxuatban', nxbForm);
    showToast(res.message || 'Lưu nhà xuất bản thành công.');
    showNXBForm.value = false;
    await bookStore.fetchPublishers();
  } catch (err) {
    showToast(err.message || 'Lỗi lưu nhà xuất bản.', 'error');
  }
};

const openCreateCat = () => {
  if (showCatForm.value && !editingCatId.value) {
    showCatForm.value = false;
    return;
  }
  editingCatId.value = null;
  Object.assign(catForm, { TenTheLoai: '', MoTa: '' });
  showCatForm.value = true;
};

const openEditCat = (c) => {
  editingCatId.value = c._id;
  Object.assign(catForm, { TenTheLoai: c.TenTheLoai, MoTa: c.MoTa || '' });
  showCatForm.value = true;
};

const handleSaveCat = async () => {
  try {
    const res = editingCatId.value
      ? await axiosClient.put(`/theloai/${editingCatId.value}`, catForm)
      : await axiosClient.post('/theloai', catForm);
    showToast(res.message || 'Lưu thể loại thành công.');
    showCatForm.value = false;
    await bookStore.fetchCategories();
  } catch (err) {
    showToast(err.message || 'Lỗi lưu thể loại.', 'error');
  }
};

const confirmDelete = (type, id, name) => {
  const titleMap = {
    book: 'Xác nhận xóa đầu sách',
    nxb: 'Xác nhận xóa nhà xuất bản',
    cat: 'Xác nhận xóa thể loại'
  };
  Object.assign(deleteModal, {
    show: true,
    type,
    id,
    title: titleMap[type] || 'Xác nhận xóa',
    message: `Bạn có chắc muốn xóa "${name}" không?`
  });
};

const executeDelete = async () => {
  deleteModal.show = false;
  try {
    if (deleteModal.type === 'book') {
      const res = await bookStore.deleteBook(deleteModal.id);
      showToast(res.message || 'Xóa đầu sách thành công.');
      await fetchAdminBooks();
    } else if (deleteModal.type === 'nxb') {
      const res = await axiosClient.delete(`/nhaxuatban/${deleteModal.id}`);
      showToast(res.message || 'Xóa nhà xuất bản thành công.');
      await bookStore.fetchPublishers();
    } else {
      const res = await axiosClient.delete(`/theloai/${deleteModal.id}`);
      showToast(res.message || 'Xóa thể loại thành công.');
      await bookStore.fetchCategories();
    }
  } catch (err) {
    showToast(err.message || 'Không thể xóa.', 'error');
  }
};

onMounted(() => {
  bookStore.fetchPublishers();
  bookStore.fetchCategories();
  fetchAdminBooks();
});
</script>

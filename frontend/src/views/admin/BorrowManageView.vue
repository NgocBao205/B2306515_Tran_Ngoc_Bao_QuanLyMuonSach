<template>
  <div class="space-y-5">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <h1 class="text-2xl font-bold text-slate-800">Quản lý Mượn / Trả sách</h1>
      <div class="flex flex-wrap items-center gap-2">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Tìm độc giả, SĐT, sách, bản sao..."
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-56"
          @keyup.enter="loadBorrows"
        />
        <button
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          @click="loadBorrows"
        >
          Tìm
        </button>
        <button
          class="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          @click="openWalkInModal"
        >
          + Tạo phiếu mượn tại quầy
        </button>
        <select
          v-model="filterStatus"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          @change="handleFilterChange"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="ChoDuyet">Chờ duyệt</option>
          <option value="DaDuyet">Đã duyệt</option>
          <option value="DangMuon">Đang mượn</option>
          <option value="QuaHan">Quá hạn</option>
          <option value="DaTra">Đã trả</option>
          <option value="TraTre">Trả trễ</option>
          <option value="HuHong">Hư hỏng</option>
          <option value="MatSach">Mất sách</option>
        </select>
      </div>
    </div>

    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">Độc giả</th>
            <th class="px-4 py-3">Sách / Bản sao</th>
            <th class="px-4 py-3 whitespace-nowrap">Trạng thái</th>
            <th class="px-4 py-3 whitespace-nowrap">Hạn trả</th>
            <th class="px-4 py-3 whitespace-nowrap">Phạt</th>
            <th class="px-4 py-3 text-right whitespace-nowrap">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-if="borrowStore.loading">
            <td colspan="6" class="py-8 text-center text-slate-500">Đang tải dữ liệu...</td>
          </tr>
          <tr v-else-if="borrowStore.allBorrows.length === 0">
            <td colspan="6" class="py-8 text-center text-slate-500">Không có phiếu mượn nào phù hợp.</td>
          </tr>
          <tr v-else v-for="item in borrowStore.allBorrows" :key="item._id" class="align-middle">
            <td class="px-4 py-3">
              <div class="font-medium text-slate-800">
                {{ item.MaDocGia?.HoLot }} {{ item.MaDocGia?.Ten }}
              </div>
              <div class="text-xs text-slate-500">{{ item.MaDocGia?.DienThoai }}</div>
            </td>
            <td class="px-4 py-3">
              <div class="font-medium text-slate-800">{{ item.MaSach?.TenSach }}</div>
              <div class="text-xs font-mono text-slate-500">{{ item.MaBanSao || 'Chưa gán' }}</div>
            </td>
            <td class="px-4 py-3 whitespace-nowrap">
              <StatusBadge :status="item.TrangThai" />
            </td>
            <td class="px-4 py-3 whitespace-nowrap text-xs text-slate-600">{{ formatDate(item.HanTra) }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-xs">
              <span v-if="item.SuCo?.TienPhat > 0" class="font-semibold text-rose-600">
                {{ formatCurrency(item.SuCo.TienPhat) }}
                ({{ item.SuCo.DaThanhToanPhat ? 'Đã thu' : 'Chưa thu' }})
              </span>
              <span v-else class="text-slate-400">-</span>
            </td>
            <td class="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
              <button
                v-if="item.TrangThai === 'ChoDuyet'"
                class="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
                @click="action(() => borrowStore.approveBorrow(item._id))"
              >
                Duyệt
              </button>
              <button
                v-if="item.TrangThai === 'ChoDuyet'"
                class="rounded bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300"
                @click="handleReject(item._id)"
              >
                Từ chối
              </button>
              <button
                v-if="item.TrangThai === 'DaDuyet'"
                class="rounded bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                @click="action(() => borrowStore.handOverBook(item._id))"
              >
                Giao sách
              </button>
              <button
                v-if="['DangMuon', 'QuaHan'].includes(item.TrangThai)"
                class="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                @click="openReturnModal(item)"
              >
                Trả sách
              </button>
              <button
                v-if="['DangMuon', 'QuaHan'].includes(item.TrangThai)"
                class="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700"
                @click="handleReportLost(item._id)"
              >
                Báo mất
              </button>
              <button
                v-if="item.SuCo?.TienPhat > 0 && !item.SuCo?.DaThanhToanPhat"
                class="rounded bg-amber-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-600"
                @click="action(() => borrowStore.payFine(item._id))"
              >
                Thu phạt
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ReturnBookModal
      :show="showModal"
      :borrow="selectedBorrow"
      :submitting="submitting"
      @close="showModal = false"
      @confirm="handleReturnConfirm"
    />

    <ConfirmModal
      :show="confirmModal.show"
      :title="confirmModal.title"
      :message="confirmModal.message"
      :confirm-text="confirmModal.confirmText"
      :danger="confirmModal.danger"
      :with-input="confirmModal.withInput"
      :input-label="confirmModal.inputLabel"
      input-placeholder="Nhập lý do (tùy chọn)..."
      @cancel="confirmModal.show = false"
      @confirm="handleConfirmModal"
    />

    <!-- MODAL MƯỢN TẠI QUẦY CÓ TÌM KIẾM -->
    <div v-if="walkIn.show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h3 class="text-lg font-bold text-slate-800">Tạo phiếu mượn trực tiếp tại quầy</h3>
        <form class="mt-4 space-y-4" @submit.prevent="handleWalkInSubmit">
          <!-- Tìm kiếm Độc giả -->
          <div ref="readerBoxRef" class="relative">
            <label class="block text-xs font-medium text-slate-700">Độc giả *</label>

            <div
              v-if="selectedReader"
              class="mt-1 flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-sm"
            >
              <div>
                <p class="font-semibold text-slate-800">
                  {{ selectedReader.MaDocGia }} - {{ selectedReader.HoLot }} {{ selectedReader.Ten }}
                </p>
                <p class="text-xs text-slate-500">
                  SĐT: {{ selectedReader.DienThoai }} • Đang mượn: {{ selectedReader.SoSachDangMuon }}/3
                </p>
              </div>
              <button
                type="button"
                class="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                title="Chọn độc giả khác"
                @click="clearSelectedReader"
              >
                <X class="h-4 w-4" />
              </button>
            </div>

            <div v-else class="relative mt-1">
              <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                v-model="walkIn.readerQuery"
                type="text"
                placeholder="Nhập mã ĐG, họ tên hoặc số điện thoại..."
                class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                @focus="walkIn.showReaderDropdown = true"
                @input="onReaderSearchInput"
              />

              <div
                v-if="walkIn.showReaderDropdown"
                class="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg"
              >
                <div v-if="filteredReaders.length === 0" class="px-3 py-2.5 text-xs text-slate-500">
                  Không tìm thấy độc giả phù hợp.
                </div>
                <button
                  v-for="r in filteredReaders"
                  :key="r._id"
                  type="button"
                  class="flex w-full items-center justify-between border-b border-slate-100 px-3 py-2 text-left text-xs last:border-none hover:bg-indigo-50"
                  @click="selectReader(r)"
                >
                  <div>
                    <p class="font-semibold text-slate-800">
                      {{ r.MaDocGia }} - {{ r.HoLot }} {{ r.Ten }}
                    </p>
                    <p class="text-slate-500">SĐT: {{ r.DienThoai }}</p>
                  </div>
                  <span
                    class="rounded-full px-2 py-0.5 text-[11px] font-medium"
                    :class="
                      r.TrangThaiTaiKhoan === 'HoatDong' && r.SoSachDangMuon < 3 && (r.TongNoPhat || 0) === 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    "
                  >
                    {{ r.TrangThaiTaiKhoan !== 'HoatDong' ? 'Bị khóa' : `Mượn ${r.SoSachDangMuon}/3` }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- Tìm kiếm Đầu sách -->
          <div ref="bookBoxRef" class="relative">
            <label class="block text-xs font-medium text-slate-700">Đầu sách *</label>

            <div
              v-if="selectedBook"
              class="mt-1 flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-sm"
            >
              <div>
                <p class="font-semibold text-slate-800">
                  {{ selectedBook.MaSach }} - {{ selectedBook.TenSach }}
                </p>
                <p class="text-xs text-emerald-600 font-medium">
                  Còn {{ selectedBook.SoQuyenKhaDung }} quyển sẵn sàng
                </p>
              </div>
              <button
                type="button"
                class="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                title="Chọn sách khác"
                @click="clearSelectedBook"
              >
                <X class="h-4 w-4" />
              </button>
            </div>

            <div v-else class="relative mt-1">
              <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                v-model="walkIn.bookQuery"
                type="text"
                placeholder="Nhập mã sách, tên sách hoặc tác giả..."
                class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                @focus="walkIn.showBookDropdown = true"
                @input="onBookSearchInput"
              />

              <div
                v-if="walkIn.showBookDropdown"
                class="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg"
              >
                <div v-if="filteredBooks.length === 0" class="px-3 py-2.5 text-xs text-slate-500">
                  Không tìm thấy đầu sách phù hợp.
                </div>
                <button
                  v-for="b in filteredBooks"
                  :key="b._id"
                  type="button"
                  :disabled="b.SoQuyenKhaDung <= 0"
                  class="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 text-left text-xs last:border-none"
                  :class="
                    b.SoQuyenKhaDung > 0
                      ? 'hover:bg-indigo-50 cursor-pointer'
                      : 'opacity-50 cursor-not-allowed bg-slate-50'
                  "
                  @click="selectBook(b)"
                >
                  <div class="min-w-0 flex-1">
                    <p class="truncate font-semibold text-slate-800">
                      {{ b.MaSach }} - {{ b.TenSach }}
                    </p>
                    <p class="truncate text-slate-500">{{ b.NguonGocTacGia || 'Đang cập nhật' }}</p>
                  </div>
                  <span
                    class="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium"
                    :class="
                      b.SoQuyenKhaDung > 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    "
                  >
                    {{ b.SoQuyenKhaDung > 0 ? `Còn ${b.SoQuyenKhaDung}` : 'Hết sách' }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
              @click="walkIn.show = false"
            >
              Hủy
            </button>
            <button
              type="submit"
              :disabled="!walkIn.maDocGia || !walkIn.maSach"
              class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Xác nhận giao sách
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Search, X } from 'lucide-vue-next';
import { useBorrowStore } from '../../stores/borrowStore';
import axiosClient from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge.vue';
import ReturnBookModal from '../../components/ReturnBookModal.vue';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { showToast } from '../../utils/toast';

const route = useRoute();
const router = useRouter();
const borrowStore = useBorrowStore();

const filterStatus = ref(route.query.trangThai || '');
const searchQuery = ref('');
const showModal = ref(false);
const selectedBorrow = ref(null);
const submitting = ref(false);

const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-');
const formatCurrency = (val) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const loadBorrows = () => {
  borrowStore.fetchAllBorrows({
    trangThai: filterStatus.value || undefined,
    search: searchQuery.value || undefined
  });
};

const handleFilterChange = () => {
  router.replace({
    query: filterStatus.value ? { trangThai: filterStatus.value } : {}
  });
  loadBorrows();
};

watch(
  () => route.query.trangThai,
  (newStatus) => {
    const normalized = newStatus || '';
    if (filterStatus.value !== normalized) {
      filterStatus.value = normalized;
      loadBorrows();
    }
  }
);

const confirmModal = reactive({
  show: false,
  type: '',
  targetId: null,
  title: '',
  message: '',
  confirmText: 'Xác nhận',
  danger: false,
  withInput: false,
  inputLabel: ''
});

const action = async (fn) => {
  try {
    const res = await fn();
    showToast(res.message);
    loadBorrows();
  } catch (err) {
    showToast(err.message || 'Thao tác thất bại.', 'error');
  }
};

const handleReject = (id) => {
  Object.assign(confirmModal, {
    show: true,
    type: 'reject',
    targetId: id,
    title: 'Từ chối phiếu mượn',
    message: 'Vui lòng nhập lý do từ chối để thông báo cho độc giả.',
    confirmText: 'Từ chối',
    danger: true,
    withInput: true,
    inputLabel: 'Lý do từ chối'
  });
};

const handleReportLost = (id) => {
  Object.assign(confirmModal, {
    show: true,
    type: 'lost',
    targetId: id,
    title: 'Lập biên bản mất sách',
    message: 'Hệ thống sẽ ghi nhận mất sách và tính phí bồi thường 120% giá bìa.',
    confirmText: 'Xác nhận mất sách',
    danger: true,
    withInput: false,
    inputLabel: ''
  });
};

const handleConfirmModal = async (inputVal) => {
  confirmModal.show = false;
  if (confirmModal.type === 'reject') {
    await action(() => borrowStore.rejectBorrow(confirmModal.targetId, inputVal || ''));
  } else if (confirmModal.type === 'lost') {
    await action(() => borrowStore.reportLost(confirmModal.targetId, 'Thủ thư lập biên bản mất sách tại quầy.'));
  }
};

const readerBoxRef = ref(null);
const bookBoxRef = ref(null);
let readerSearchTimer = null;
let bookSearchTimer = null;

const walkIn = reactive({
  show: false,
  maDocGia: '',
  maSach: '',
  readerQuery: '',
  bookQuery: '',
  showReaderDropdown: false,
  showBookDropdown: false,
  readers: [],
  books: []
});

const selectedReader = computed(() =>
  walkIn.readers.find((r) => r._id === walkIn.maDocGia) || null
);

const selectedBook = computed(() =>
  walkIn.books.find((b) => b._id === walkIn.maSach) || null
);

const filteredReaders = computed(() => {
  const q = walkIn.readerQuery.trim().toLowerCase();
  if (!q) return walkIn.readers;
  return walkIn.readers.filter((r) => {
    const fullName = `${r.HoLot || ''} ${r.Ten || ''}`.toLowerCase();
    return (
      (r.MaDocGia || '').toLowerCase().includes(q) ||
      fullName.includes(q) ||
      (r.DienThoai || '').includes(q)
    );
  });
});

const filteredBooks = computed(() => {
  const q = walkIn.bookQuery.trim().toLowerCase();
  if (!q) return walkIn.books;
  return walkIn.books.filter(
    (b) =>
      (b.MaSach || '').toLowerCase().includes(q) ||
      (b.TenSach || '').toLowerCase().includes(q) ||
      (b.NguonGocTacGia || '').toLowerCase().includes(q)
  );
});

const onReaderSearchInput = () => {
  walkIn.showReaderDropdown = true;
  clearTimeout(readerSearchTimer);
  readerSearchTimer = setTimeout(async () => {
    const res = await axiosClient.get('/docgia', {
      params: { search: walkIn.readerQuery.trim() || undefined }
    });
    walkIn.readers = res;
  }, 250);
};

const onBookSearchInput = () => {
  walkIn.showBookDropdown = true;
  clearTimeout(bookSearchTimer);
  bookSearchTimer = setTimeout(async () => {
    const res = await axiosClient.get('/sach', {
      params: { search: walkIn.bookQuery.trim() || undefined, limit: 100 }
    });
    walkIn.books = res.items || [];
  }, 250);
};

const selectReader = (r) => {
  walkIn.maDocGia = r._id;
  walkIn.showReaderDropdown = false;
};

const clearSelectedReader = () => {
  walkIn.maDocGia = '';
  walkIn.readerQuery = '';
  walkIn.showReaderDropdown = true;
};

const selectBook = (b) => {
  if (b.SoQuyenKhaDung <= 0) return;
  walkIn.maSach = b._id;
  walkIn.showBookDropdown = false;
};

const clearSelectedBook = () => {
  walkIn.maSach = '';
  walkIn.bookQuery = '';
  walkIn.showBookDropdown = true;
};

const handleOutsideClick = (e) => {
  if (readerBoxRef.value && !readerBoxRef.value.contains(e.target)) {
    walkIn.showReaderDropdown = false;
  }
  if (bookBoxRef.value && !bookBoxRef.value.contains(e.target)) {
    walkIn.showBookDropdown = false;
  }
};

const openWalkInModal = async () => {
  Object.assign(walkIn, {
    show: true,
    maDocGia: '',
    maSach: '',
    readerQuery: '',
    bookQuery: '',
    showReaderDropdown: false,
    showBookDropdown: false
  });
  const [readersRes, booksRes] = await Promise.all([
    axiosClient.get('/docgia'),
    axiosClient.get('/sach', { params: { limit: 100 } })
  ]);
  walkIn.readers = readersRes;
  walkIn.books = booksRes.items || [];
};

const handleWalkInSubmit = async () => {
  if (!walkIn.maDocGia || !walkIn.maSach) return;
  try {
    const res = await axiosClient.post('/muonsach/muon-truc-tiep', {
      maDocGia: walkIn.maDocGia,
      maSach: walkIn.maSach
    });
    showToast(res.message);
    walkIn.show = false;
    loadBorrows();
  } catch (err) {
    showToast(err.message || 'Không thể tạo phiếu mượn tại quầy.', 'error');
  }
};

const openReturnModal = (item) => {
  selectedBorrow.value = item;
  showModal.value = true;
};

const handleReturnConfirm = async ({ id, tinhTrang, moTa }) => {
  submitting.value = true;
  try {
    const res = await borrowStore.returnBook(id, { tinhTrang, moTa });
    showToast(res.message);
    showModal.value = false;
    loadBorrows();
  } catch (err) {
    showToast(err.message || 'Lỗi nghiệm thu trả sách.', 'error');
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  loadBorrows();
  document.addEventListener('click', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
  clearTimeout(readerSearchTimer);
  clearTimeout(bookSearchTimer);
});
</script>
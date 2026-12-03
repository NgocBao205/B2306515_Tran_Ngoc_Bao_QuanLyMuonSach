export const TINH_TRANG_VAT_LY_LABELS = {
  Moi: 'Mới',
  Tot: 'Tốt',
  RachNhe: 'Rách nhẹ',
  HuHongNang: 'Hư hỏng nặng',
  DaMat: 'Đã mất'
};

export const TRANG_THAI_LUU_THONG_LABELS = {
  SanSang: 'Sẵn sàng',
  DaDatCho: 'Đã đặt chỗ',
  DangMuon: 'Đang mượn',
  BaoTri: 'Bảo trì',
  NgungLuuThong: 'Ngừng lưu thông'
};

export const TRANG_THAI_TAI_KHOAN_LABELS = {
  HoatDong: 'Hoạt động',
  CanhBao: 'Cảnh báo',
  BiKhoa: 'Bị khóa'
};

export const CHUC_VU_LABELS = {
  QuanLy: 'Quản lý',
  ThuThu: 'Thủ thư'
};

export const LOAI_SU_CO_LABELS = {
  KhongCo: 'Không có',
  QuaHan: 'Quá hạn',
  RachNhe: 'Rách nhẹ',
  HuHongNang: 'Hư hỏng nặng',
  MatSach: 'Mất sách',
  QuaHanVaHuHong: 'Quá hạn & Hư hỏng'
};

export const labelOf = (map, key) => map[key] || key || '-';

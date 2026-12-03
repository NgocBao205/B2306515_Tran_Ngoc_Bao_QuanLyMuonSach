require('dotenv').config();
const connectDB = require('./config/db');
const NhanVien = require('./models/NhanVien');
const DocGia = require('./models/DocGia');
const NhaXuatBan = require('./models/NhaXuatBan');
const TheLoai = require('./models/TheLoai');
const Sach = require('./models/Sach');
const TheoDoiMuonSach = require('./models/TheoDoiMuonSach');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      NhanVien.deleteMany({}),
      DocGia.deleteMany({}),
      NhaXuatBan.deleteMany({}),
      TheLoai.deleteMany({}),
      Sach.deleteMany({}),
      TheoDoiMuonSach.deleteMany({})
    ]);

    // 1. Khởi tạo Nhân viên (QuanLy & ThuThu)
    const [nv1, nv2, nv3] = await Promise.all([
      NhanVien.create({
        MSNV: 'NV001',
        HoTenNV: 'Nguyễn Quản Lý',
        Password: '123456',
        ChucVu: 'QuanLy',
        DiaChi: 'Quận Ninh Kiều, Cần Thơ',
        SoDienThoai: '0901000001'
      }),
      NhanVien.create({
        MSNV: 'NV002',
        HoTenNV: 'Trần Thị Thu Thư',
        Password: '123456',
        ChucVu: 'ThuThu',
        DiaChi: 'Quận Bình Thủy, Cần Thơ',
        SoDienThoai: '0901000002'
      }),
      NhanVien.create({
        MSNV: 'NV003',
        HoTenNV: 'Lê Minh Khoa',
        Password: '123456',
        ChucVu: 'ThuThu',
        DiaChi: 'Quận Cái Răng, Cần Thơ',
        SoDienThoai: '0901000003'
      })
    ]);

    // 2. Khởi tạo Độc giả (Đồng bộ chính xác SoSachDangMuon & TongNoPhat với phiếu mượn bên dưới)
    const [dg1, dg2, dg3, dg4, dg5, dg6] = await Promise.all([
      DocGia.create({
        MaDocGia: 'DG001',
        HoLot: 'Trần Văn',
        Ten: 'An',
        NgaySinh: new Date('2003-05-15'),
        Phai: 'Nam',
        DiaChi: 'Đường 3/2, Ninh Kiều, Cần Thơ',
        DienThoai: '0912000001',
        Password: '123456',
        TrangThaiTaiKhoan: 'HoatDong',
        SoSachDangMuon: 3, // Đạt trần 3/3: S001-01 (DangMuon), S008-01 (DangMuon), S003-01 (DaDuyet)
        TongNoPhat: 0
      }),
      DocGia.create({
        MaDocGia: 'DG002',
        HoLot: 'Nguyễn Thị',
        Ten: 'Bình',
        NgaySinh: new Date('2002-11-20'),
        Phai: 'Nữ',
        DiaChi: 'Đường Mậu Thân, Ninh Kiều, Cần Thơ',
        DienThoai: '0912000002',
        Password: '123456',
        TrangThaiTaiKhoan: 'BiKhoa',
        SoSachDangMuon: 1, // S002-01 (QuaHan)
        TongNoPhat: 94800 // 120% giá bìa sách S005 (79.000đ) do làm mất sách
      }),
      DocGia.create({
        MaDocGia: 'DG003',
        HoLot: 'Lê Hoàng',
        Ten: 'Cường',
        NgaySinh: new Date('2004-02-10'),
        Phai: 'Nam',
        DiaChi: 'Quận Cái Răng, Cần Thơ',
        DienThoai: '0912000003',
        Password: '123456',
        TrangThaiTaiKhoan: 'CanhBao',
        SoSachDangMuon: 1, // S004 đang ChoDuyet
        TongNoPhat: 15000 // Nợ phạt trả trễ 3 ngày sách S007-01
      }),
      DocGia.create({
        MaDocGia: 'DG004',
        HoLot: 'Phạm Minh',
        Ten: 'Duy',
        NgaySinh: new Date('2001-08-03'),
        Phai: 'Nam',
        DiaChi: 'Đường Nguyễn Văn Cừ, Ninh Kiều, Cần Thơ',
        DienThoai: '0912000004',
        Password: '123456',
        TrangThaiTaiKhoan: 'HoatDong',
        SoSachDangMuon: 1, // Đang mượn S004-02
        TongNoPhat: 0
      }),
      DocGia.create({
        MaDocGia: 'DG005',
        HoLot: 'Võ Ngọc',
        Ten: 'Hân',
        NgaySinh: new Date('2003-12-25'),
        Phai: 'Nữ',
        DiaChi: 'Quận Ninh Kiều, Cần Thơ',
        DienThoai: '0912000005',
        Password: '123456',
        TrangThaiTaiKhoan: 'HoatDong',
        SoSachDangMuon: 0, // Sạch phiếu, sẵn sàng test mượn mới
        TongNoPhat: 0
      }),
      DocGia.create({
        MaDocGia: 'DG006',
        HoLot: 'Đặng Gia',
        Ten: 'Bảo',
        NgaySinh: new Date('2003-09-14'),
        Phai: 'Khác',
        DiaChi: 'Quận Bình Thủy, Cần Thơ',
        DienThoai: '0912000006',
        Password: '123456',
        TrangThaiTaiKhoan: 'HoatDong',
        SoSachDangMuon: 2, // Đang mượn S012-01 (đã gia hạn 2/2) & S004-01 (test chặn gia hạn vì S004 hết sách + có DG003 chờ)
        TongNoPhat: 0
      })
    ]);

    // 3. Khởi tạo Nhà xuất bản & Thể loại
    const [nxb1, nxb2, nxb3, nxb4, nxb5] = await Promise.all([
      NhaXuatBan.create({ MaNXB: 'NXB001', TenNXB: 'Nhà Xuất Bản Trẻ', DiaChi: '161B Lý Chính Thắng, Quận 3, TP.HCM' }),
      NhaXuatBan.create({ MaNXB: 'NXB002', TenNXB: 'NXB Giáo Dục Việt Nam', DiaChi: '81 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội' }),
      NhaXuatBan.create({ MaNXB: 'NXB003', TenNXB: 'NXB Tổng Hợp TP.HCM', DiaChi: '62 Nguyễn Thị Minh Khai, Quận 1, TP.HCM' }),
      NhaXuatBan.create({ MaNXB: 'NXB004', TenNXB: 'NXB Kim Đồng', DiaChi: '55 Quang Trung, Hai Bà Trưng, Hà Nội' }),
      NhaXuatBan.create({ MaNXB: 'NXB005', TenNXB: 'NXB Lao Động', DiaChi: '175 Giảng Võ, Đống Đa, Hà Nội' })
    ]);

    const [tl1, tl2, tl3, tl4, tl5] = await Promise.all([
      TheLoai.create({ MaTheLoai: 'TL001', TenTheLoai: 'Công nghệ thông tin', MoTa: 'Sách lập trình, hệ thống và cơ sở dữ liệu' }),
      TheLoai.create({ MaTheLoai: 'TL002', TenTheLoai: 'Văn học', MoTa: 'Tiểu thuyết, truyện ngắn, văn học trong và ngoài nước' }),
      TheLoai.create({ MaTheLoai: 'TL003', TenTheLoai: 'Kỹ năng sống', MoTa: 'Phát triển bản thân, giao tiếp và tư duy' }),
      TheLoai.create({ MaTheLoai: 'TL004', TenTheLoai: 'Khoa học & Tư duy', MoTa: 'Khoa học, tâm lý học và nghiên cứu' }),
      TheLoai.create({ MaTheLoai: 'TL005', TenTheLoai: 'Thiếu nhi', MoTa: 'Sách dành cho thiếu nhi và học sinh' })
    ]);

    // 4. Khởi tạo 16 đầu sách (Test đủ phân trang 2 trang, sách hết bản sao, sách không có ảnh bìa)
    const sachTemplates = [
      {
        MaSach: 'S001',
        TenSach: 'Python và Ứng dụng Lập Trình Web',
        DonGia: 199000,
        NamXuatBan: 2024,
        MaNXB: nxb1._id,
        TheLoai: tl1._id,
        NguonGocTacGia: 'Đào Xuân Hiệp, Huỳnh Lê Trường Phát',
        AnhBia: 'https://bizweb.dktcdn.net/100/180/408/products/python-bia.jpg?v=1716207617230',
        MoTa: 'Cẩm nang lập trình web toàn diện từ HTML, CSS, JavaScript, DOM đến xử lý bất đồng bộ AJAX, SQL và bảo mật ứng dụng.'
      },
      {
        MaSach: 'S002',
        TenSach: 'Giáo Trình Cấu Trúc Dữ Liệu Và Giải Thuật',
        DonGia: 145000,
        NamXuatBan: 2022,
        MaNXB: nxb2._id,
        TheLoai: tl1._id,
        NguonGocTacGia: 'Đỗ Trung Kiên, Đặng Xuân Thọ',
        AnhBia: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSxs_yjjeVvvPveyvbK7FJTRaewBiKI9gofTVfmKRmCXb_cLB1yeWv7K4&s=10',
        MoTa: 'Giáo trình nền tảng về phân tích giải thuật, đệ quy, danh sách liên kết, ngăn xếp, hàng đợi, cây và các thuật toán tìm kiếm, sắp xếp.'
      },
      {
        MaSach: 'S003',
        TenSach: 'Clean Code - Mã Sạch Và Con Đường Trở Thành Lập Trình Viên Giỏi',
        DonGia: 386000,
        NamXuatBan: 2022,
        MaNXB: nxb3._id,
        TheLoai: tl1._id,
        NguonGocTacGia: 'Robert C. Martin',
        AnhBia: 'https://bizweb.dktcdn.net/thumb/grande/100/180/408/products/clean-code.jpg?v=1649847195810',
        MoTa: 'Cẩm nang thực hành viết mã nguồn sạch, dễ đọc, dễ bảo trì và tái cấu trúc hệ thống phần mềm chuyên nghiệp.'
      },
      {
        MaSach: 'S004',
        TenSach: 'Kỹ Thuật Lập Trình Hướng Đối Tượng (Bản In Nội Bộ)',
        DonGia: 120000,
        NamXuatBan: 2023,
        MaNXB: nxb2._id,
        TheLoai: tl1._id,
        NguonGocTacGia: 'Khoa Công Nghệ Thông Tin',
        AnhBia: '', // Cố tình để trống ảnh bìa để test giao diện khung bìa mặc định
        MoTa: 'Tài liệu học tập về tính đóng gói, kế thừa, đa hình và các nguyên lý SOLID.'
      },
      {
        MaSach: 'S005',
        TenSach: 'Nhà Giả Kim',
        DonGia: 79000,
        NamXuatBan: 2020,
        MaNXB: nxb1._id,
        TheLoai: tl2._id,
        NguonGocTacGia: 'Paulo Coelho',
        AnhBia: 'https://cdn1.fahasa.com/media/catalog/product/n/h/nha-gia-kim-b.jpg',
        MoTa: 'Hành trình theo đuổi vận mệnh và lắng nghe tiếng gọi trái tim của chàng chăn cừu Santiago.'
      },
      {
        MaSach: 'S006',
        TenSach: 'Đắc Nhân Tâm',
        DonGia: 86000,
        NamXuatBan: 2021,
        MaNXB: nxb3._id,
        TheLoai: tl3._id,
        NguonGocTacGia: 'Dale Carnegie',
        AnhBia: 'https://cdn1.fahasa.com/media/flashmagazine/images/page_images/dac_nhan_tam/2024_06_10_11_08_00_1-390x510.jpg',
        MoTa: 'Nghệ thuật thu phục lòng người, giao tiếp ứng xử và tạo dựng thiện cảm bền vững trong cuộc sống.'
      },
      {
        MaSach: 'S007',
        TenSach: 'Tuổi Trẻ Đáng Giá Bao Nhiêu',
        DonGia: 90000,
        NamXuatBan: 2022,
        MaNXB: nxb1._id,
        TheLoai: tl3._id,
        NguonGocTacGia: 'Rosie Nguyễn',
        AnhBia: 'https://cdn2.tuoitre.vn/nld/2018/3/24/sach-1521858607292758740290.jpg',
        MoTa: 'Những trải nghiệm thực tế giúp người trẻ định hướng bản thân, rèn luyện kỹ năng và tự học hiệu quả.'
      },
      {
        MaSach: 'S008',
        TenSach: 'MongoDB in Action',
        DonGia: 320000,
        NamXuatBan: 2016,
        MaNXB: nxb2._id,
        TheLoai: tl1._id,
        NguonGocTacGia: 'Kyle Banker',
        AnhBia: 'https://d28hgpri8am2if.cloudfront.net/book_images/onix/cvr9781638353560/mongodb-in-action-9781638353560_hr.jpg',
        MoTa: 'Hướng dẫn thực hành cơ sở dữ liệu hướng tài liệu MongoDB: thiết kế schema NoSQL, truy vấn Aggregation, đánh chỉ mục và mở rộng hệ thống.'
      },
      {
        MaSach: 'S009',
        TenSach: 'Vue.js 3 Design Patterns and Best Practices',
        DonGia: 135000,
        NamXuatBan: 2024,
        MaNXB: nxb2._id,
        TheLoai: tl1._id,
        NguonGocTacGia: 'Pablo David Garaguso',
        AnhBia: 'https://m.media-amazon.com/images/I/61Ip4W9rAbL._AC_UF1000,1000_QL80_.jpg',
        MoTa: 'Làm chủ Composition Patterns, quản lý trạng thái tập trung và tối ưu hóa giao diện SPA.'
      },
      {
        MaSach: 'S010',
        TenSach: 'Dế Mèn Phiêu Lưu Ký',
        DonGia: 65000,
        NamXuatBan: 2019,
        MaNXB: nxb4._id,
        TheLoai: tl5._id,
        NguonGocTacGia: 'Tô Hoài',
        AnhBia: 'https://cdn1.fahasa.com/media/catalog/product/d/e/de_men_phieu_luu_ky_mh_truong_qua_tb_2026.jpg',
        MoTa: 'Tác phẩm văn học thiếu nhi kinh điển Việt Nam kể về chuyến phiêu lưu đầy bài học trưởng thành của Dế Mèn.'
      },
      {
        MaSach: 'S011',
        TenSach: 'Kính Vạn Hoa - Tập 1',
        DonGia: 95000,
        NamXuatBan: 2021,
        MaNXB: nxb4._id,
        TheLoai: tl2._id,
        NguonGocTacGia: 'Nguyễn Nhật Ánh',
        AnhBia: 'https://cdn1.fahasa.com/media/catalog/product/8/9/8935036685926.jpg',
        MoTa: 'Những câu chuyện học trò hóm hỉnh, trong sáng xoay quanh bộ ba Quý Ròm, Tiểu Long và nhỏ Hạnh.'
      },
      {
        MaSach: 'S012',
        TenSach: 'Tư Duy Nhanh Và Chậm',
        DonGia: 199000,
        NamXuatBan: 2023,
        MaNXB: nxb5._id,
        TheLoai: tl4._id,
        NguonGocTacGia: 'Daniel Kahneman',
        AnhBia: 'https://www.fahasa.com/blog/wp-content/uploads/2025/03/thinking-sach.jpg',
        MoTa: 'Khám phá hai hệ thống tư duy chi phối mọi quyết định, cảm xúc và sai lệch nhận thức của con người.'
      },
      {
        MaSach: 'S013',
        TenSach: 'Cây Cam Ngọt Của Tôi',
        DonGia: 108000,
        NamXuatBan: 2021,
        MaNXB: nxb1._id,
        TheLoai: tl2._id,
        NguonGocTacGia: 'José Mauro de Vasconcelos',
        AnhBia: 'https://cdn2.tuoitre.vn/nld/2021/1/22/13-cay-cam-ngot-161132379604435791636.jpg',
        MoTa: 'Câu chuyện cảm động về cậu bé Zezé thông minh, nhạy cảm và cây cam ngọt nhỏ bé nơi góc vườn.'
      },
      {
        MaSach: 'S014',
        TenSach: 'Lược Sử Thời Gian',
        DonGia: 115000,
        NamXuatBan: 2020,
        MaNXB: nxb1._id,
        TheLoai: tl4._id,
        NguonGocTacGia: 'Stephen Hawking',
        AnhBia: 'https://upload.wikimedia.org/wikipedia/vi/2/21/L%C6%B0%E1%BB%A3c_s%E1%BB%AD_th%E1%BB%9Di_gian_%28in_l%E1%BA%A7n_th%E1%BB%A9_34%29.jpg',
        MoTa: 'Những khám phá vĩ đại về vũ trụ, lỗ đen, vụ nổ Big Bang và bản chất của không gian - thời gian.'
      },
      {
        MaSach: 'S015',
        TenSach: 'Hoàng Tử Bé',
        DonGia: 75000,
        NamXuatBan: 2022,
        MaNXB: nxb4._id,
        TheLoai: tl5._id,
        NguonGocTacGia: 'Antoine de Saint-Exupéry',
        AnhBia: 'https://cdn1.fahasa.com/media/catalog/product/8/9/8936065773592_1.jpg',
        MoTa: 'Tác phẩm triết lý sâu sắc dành cho cả thiếu nhi và người lớn về tình bạn, tình yêu và trách nhiệm.'
      },
      {
        MaSach: 'S016',
        TenSach: 'Designing Data-Intensive Applications - Thiết Kế Hệ Thống Dữ Liệu Chuyên Sâu',
        DonGia: 350000,
        NamXuatBan: 2024,
        MaNXB: nxb3._id,
        TheLoai: tl1._id,
        NguonGocTacGia: 'Martin Kleppmann',
        AnhBia: 'https://bizweb.dktcdn.net/100/580/651/products/designing-data-intensive-applications-2nd-edition-sach-itbook-thiet-ke-he-thong-du-lieu-chuyen-sau-89ebook-martin-kleppmann-chris-riccomini-2026.png?v=1774040486027',
        MoTa: 'Phân tích chuyên sâu về kiến trúc lưu trữ dữ liệu, sao chép (replication), phân mảnh (partitioning) và độ tin cậy của hệ thống phân tán.'
      }
    ];

    const books = [];
    for (const tpl of sachTemplates) {
      const banSao = [
        { MaBanSao: `${tpl.MaSach}-01`, TinhTrangVatLy: 'Moi', TrangThaiLuuThong: 'SanSang', GhiChuVatLy: '' },
        { MaBanSao: `${tpl.MaSach}-02`, TinhTrangVatLy: 'Tot', TrangThaiLuuThong: 'SanSang', GhiChuVatLy: '' },
        { MaBanSao: `${tpl.MaSach}-03`, TinhTrangVatLy: 'Moi', TrangThaiLuuThong: 'SanSang', GhiChuVatLy: '' }
      ];

      if (tpl.MaSach === 'S001') {
        banSao[0].TrangThaiLuuThong = 'DangMuon'; // DG001 đang mượn
      }
      if (tpl.MaSach === 'S002') {
        banSao[0].TrangThaiLuuThong = 'DangMuon'; // DG002 đang giữ quá hạn
      }
      if (tpl.MaSach === 'S003') {
        banSao[0].TrangThaiLuuThong = 'DaDatCho'; // DG001 đã được duyệt chờ lấy
      }
      if (tpl.MaSach === 'S004') {
        // S004: Cả 3 bản sao đều không sẵn sàng (SoQuyenKhaDung = 0) để test trạng thái "Hết sách" & chặn gia hạn khi có người chờ
        banSao[0].TrangThaiLuuThong = 'DangMuon'; // DG006 đang mượn
        banSao[1].TrangThaiLuuThong = 'DangMuon'; // DG004 đang mượn
        banSao[2].TinhTrangVatLy = 'RachNhe';
        banSao[2].TrangThaiLuuThong = 'BaoTri';
        banSao[2].GhiChuVatLy = 'Đang dán lại gáy sách.';
      }
      if (tpl.MaSach === 'S005') {
        banSao[0].TinhTrangVatLy = 'DaMat';
        banSao[0].TrangThaiLuuThong = 'NgungLuuThong';
        banSao[0].GhiChuVatLy = 'Độc giả DG002 làm mất sách.';
      }
      if (tpl.MaSach === 'S006') {
        banSao[0].TinhTrangVatLy = 'Tot';
        banSao[2].TinhTrangVatLy = 'HuHongNang';
        banSao[2].TrangThaiLuuThong = 'BaoTri';
        banSao[2].GhiChuVatLy = 'Bung gáy, thấm nước sau khi DG006 trả, đang chờ phục chế.';
      }
      if (tpl.MaSach === 'S008') {
        banSao[0].TrangThaiLuuThong = 'DangMuon'; // DG001 đang mượn
      }
      if (tpl.MaSach === 'S009') {
        banSao[1].TinhTrangVatLy = 'RachNhe';
        banSao[1].TrangThaiLuuThong = 'SanSang';
        banSao[1].GhiChuVatLy = 'Rách nhẹ mép trang 42, đã gia cố băng keo trong.';
      }
      if (tpl.MaSach === 'S012') {
        banSao[0].TrangThaiLuuThong = 'DangMuon'; // DG006 đang mượn
      }

      books.push(await Sach.create({ ...tpl, BanSao: banSao }));
    }

    // Đồng bộ sách yêu thích mẫu cho độc giả
    await DocGia.findByIdAndUpdate(dg1._id, { sachYeuThich: [books[0]._id, books[2]._id] });
    await DocGia.findByIdAndUpdate(dg3._id, { sachYeuThich: [books[0]._id, books[4]._id] });
    await DocGia.findByIdAndUpdate(dg4._id, { sachYeuThich: [books[5]._id, books[12]._id] });
    await Sach.findByIdAndUpdate(books[0]._id, { luotThich: 2 });
    await Sach.findByIdAndUpdate(books[2]._id, { luotThich: 1 });
    await Sach.findByIdAndUpdate(books[4]._id, { luotThich: 1 });
    await Sach.findByIdAndUpdate(books[5]._id, { luotThich: 1 });
    await Sach.findByIdAndUpdate(books[12]._id, { luotThich: 1 });

    // 5. Khởi tạo Theo dõi mượn sách (Đủ 10 trạng thái, 5 loại sự cố, lịch sử gia hạn)
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    await TheoDoiMuonSach.create([
      // 1. DangMuon (đã gia hạn 1 lần) - DG001 mượn S001-01
      {
        MaDocGia: dg1._id,
        MaSach: books[0]._id,
        MaBanSao: 'S001-01',
        MSNV: nv2._id,
        TrangThai: 'DangMuon',
        NgayDangKy: new Date(now - 12 * day),
        HanLaySach: new Date(now - 10 * day),
        NgayMuon: new Date(now - 11 * day),
        HanTra: new Date(now + 10 * day),
        SoLanGiaHan: 1,
        LichSuGiaHan: [
          {
            NgayGiaHan: new Date(now - 1 * day),
            HanTraCu: new Date(now + 3 * day),
            HanTraMoi: new Date(now + 10 * day)
          }
        ]
      },
      // 2. DangMuon (mới mượn) - DG001 mượn S008-01
      {
        MaDocGia: dg1._id,
        MaSach: books[7]._id,
        MaBanSao: 'S008-01',
        MSNV: nv2._id,
        TrangThai: 'DangMuon',
        NgayDangKy: new Date(now - 3 * day),
        HanLaySach: new Date(now - 1 * day),
        NgayMuon: new Date(now - 2 * day),
        HanTra: new Date(now + 12 * day)
      },
      // 3. DaDuyet (đã giữ chỗ S003-01, chờ nhận) - DG001 (đủ 3/3 cuốn)
      {
        MaDocGia: dg1._id,
        MaSach: books[2]._id,
        MaBanSao: 'S003-01',
        MSNV: nv2._id,
        TrangThai: 'DaDuyet',
        NgayDangKy: new Date(now - 1 * day),
        HanLaySach: new Date(now + 1 * day)
      },
      // 4. QuaHan - DG002 mượn S002-01
      {
        MaDocGia: dg2._id,
        MaSach: books[1]._id,
        MaBanSao: 'S002-01',
        MSNV: nv2._id,
        TrangThai: 'QuaHan',
        NgayDangKy: new Date(now - 20 * day),
        HanLaySach: new Date(now - 18 * day),
        NgayMuon: new Date(now - 19 * day),
        HanTra: new Date(now - 5 * day),
        SuCo: {
          LoaiSuCo: 'QuaHan',
          MoTa: 'Hệ thống tự động ghi nhận quá hạn trả sách 5 ngày.',
          TienPhat: 0,
          DaThanhToanPhat: true
        }
      },
      // 5. MatSach (120% giá bìa = 94.800đ, chưa đóng phạt) - DG002 mượn S005-01
      {
        MaDocGia: dg2._id,
        MaSach: books[4]._id,
        MaBanSao: 'S005-01',
        MSNV: nv2._id,
        TrangThai: 'MatSach',
        NgayDangKy: new Date(now - 30 * day),
        HanLaySach: new Date(now - 28 * day),
        NgayMuon: new Date(now - 29 * day),
        HanTra: new Date(now - 15 * day),
        NgayTra: new Date(now - 10 * day),
        SuCo: {
          LoaiSuCo: 'MatSach',
          MoTa: 'Độc giả làm mất sách, bồi thường 120% giá bìa.',
          TienPhat: 94800,
          DaThanhToanPhat: false
        }
      },
      // 6. ChoDuyet - DG003 đặt S004 (hết bản sao sẵn sàng)
      {
        MaDocGia: dg3._id,
        MaSach: books[3]._id,
        TrangThai: 'ChoDuyet',
        NgayDangKy: new Date(now - 2 * 3600 * 1000)
      },
      // 7. TraTre (chưa đóng phạt -> DG003 CanhBao) - DG003 mượn S007-01
      {
        MaDocGia: dg3._id,
        MaSach: books[6]._id,
        MaBanSao: 'S007-01',
        MSNV: nv3._id,
        TrangThai: 'TraTre',
        NgayDangKy: new Date(now - 18 * day),
        HanLaySach: new Date(now - 16 * day),
        NgayMuon: new Date(now - 17 * day),
        HanTra: new Date(now - 3 * day),
        NgayTra: new Date(now),
        SuCo: {
          LoaiSuCo: 'QuaHan',
          MoTa: 'Trả sách trễ hạn 3 ngày (5.000đ/ngày).',
          TienPhat: 15000,
          DaThanhToanPhat: false
        }
      },
      // 8. DaTra (đúng hạn) - DG004 mượn S006-01
      {
        MaDocGia: dg4._id,
        MaSach: books[5]._id,
        MaBanSao: 'S006-01',
        MSNV: nv1._id,
        TrangThai: 'DaTra',
        NgayDangKy: new Date(now - 15 * day),
        HanLaySach: new Date(now - 13 * day),
        NgayMuon: new Date(now - 14 * day),
        HanTra: new Date(now),
        NgayTra: new Date(now - 2 * day),
        SuCo: {
          LoaiSuCo: 'KhongCo',
          MoTa: '',
          TienPhat: 0,
          DaThanhToanPhat: true
        }
      },
      // 9. DangMuon - DG004 mượn S004-02
      {
        MaDocGia: dg4._id,
        MaSach: books[3]._id,
        MaBanSao: 'S004-02',
        MSNV: nv2._id,
        TrangThai: 'DangMuon',
        NgayDangKy: new Date(now - 5 * day),
        HanLaySach: new Date(now - 3 * day),
        NgayMuon: new Date(now - 4 * day),
        HanTra: new Date(now + 10 * day)
      },
      // 10. DaHuy - DG004 đặt S010
      {
        MaDocGia: dg4._id,
        MaSach: books[9]._id,
        TrangThai: 'DaHuy',
        NgayDangKy: new Date(now - 6 * day)
      },
      // 11. DaTra (có sự cố RachNhe đã thu phạt) - DG005 mượn S009-02
      {
        MaDocGia: dg5._id,
        MaSach: books[8]._id,
        MaBanSao: 'S009-02',
        MSNV: nv3._id,
        TrangThai: 'DaTra',
        NgayDangKy: new Date(now - 14 * day),
        HanLaySach: new Date(now - 12 * day),
        NgayMuon: new Date(now - 13 * day),
        HanTra: new Date(now + 1 * day),
        NgayTra: new Date(now - 1 * day),
        SuCo: {
          LoaiSuCo: 'RachNhe',
          MoTa: 'Làm rách nhẹ trang 42, đã thu phí bồi thường bảo trì.',
          TienPhat: 27000,
          DaThanhToanPhat: true
        }
      },
      // 12. TuChoi - DG005 đặt S011
      {
        MaDocGia: dg5._id,
        MaSach: books[10]._id,
        MSNV: nv2._id,
        TrangThai: 'TuChoi',
        NgayDangKy: new Date(now - 8 * day),
        SuCo: {
          LoaiSuCo: 'KhongCo',
          MoTa: 'Từ chối do thư viện tạm ngưng phục vụ mượn về cuối tuần kiểm kê.',
          TienPhat: 0,
          DaThanhToanPhat: true
        }
      },
      // 13. DangMuon (đã gia hạn tối đa 2/2 lần) - DG006 mượn S012-01
      {
        MaDocGia: dg6._id,
        MaSach: books[11]._id,
        MaBanSao: 'S012-01',
        MSNV: nv1._id,
        TrangThai: 'DangMuon',
        NgayDangKy: new Date(now - 22 * day),
        HanLaySach: new Date(now - 20 * day),
        NgayMuon: new Date(now - 21 * day),
        HanTra: new Date(now + 7 * day),
        SoLanGiaHan: 2,
        LichSuGiaHan: [
          {
            NgayGiaHan: new Date(now - 8 * day),
            HanTraCu: new Date(now - 7 * day),
            HanTraMoi: new Date(now)
          },
          {
            NgayGiaHan: new Date(now - 1 * day),
            HanTraCu: new Date(now),
            HanTraMoi: new Date(now + 7 * day)
          }
        ]
      },
      // 14. DangMuon (chưa gia hạn, nhưng sách S004 hết bản sao + có DG003 chờ duyệt -> test chặn gia hạn) - DG006 mượn S004-01
      {
        MaDocGia: dg6._id,
        MaSach: books[3]._id,
        MaBanSao: 'S004-01',
        MSNV: nv2._id,
        TrangThai: 'DangMuon',
        NgayDangKy: new Date(now - 6 * day),
        HanLaySach: new Date(now - 4 * day),
        NgayMuon: new Date(now - 5 * day),
        HanTra: new Date(now + 9 * day),
        SoLanGiaHan: 0
      },
      // 15. HuHong (sự cố HuHongNang, đã thu phạt) - DG006 mượn S006-03
      {
        MaDocGia: dg6._id,
        MaSach: books[5]._id,
        MaBanSao: 'S006-03',
        MSNV: nv1._id,
        TrangThai: 'HuHong',
        NgayDangKy: new Date(now - 40 * day),
        HanLaySach: new Date(now - 38 * day),
        NgayMuon: new Date(now - 39 * day),
        HanTra: new Date(now - 25 * day),
        NgayTra: new Date(now - 26 * day),
        SuCo: {
          LoaiSuCo: 'HuHongNang',
          MoTa: 'Sách bị thấm nước và bung gáy nặng, độc giả đã thanh toán phí đền bù.',
          TienPhat: 86000,
          DaThanhToanPhat: true
        }
      }
    ]);

    console.log('\nKhởi tạo dữ liệu mẫu thành công (3 NV, 6 ĐG, 5 NXB, 5 Thể loại, 16 Sách, 15 Phiếu mượn)!');
    console.log('=========================================================================');
    console.log('TÀI KHOẢN TEST NHANH (Mật khẩu chung: 123456)');
    console.log('-------------------------------------------------------------------------');
    console.log('[Quản trị / Thủ thư - Đăng nhập tại /admin/login]');
    console.log('  • Quản lý (Full quyền):  NV001 / 123456');
    console.log('  • Thủ thư:               NV002 / 123456');
    console.log('[Độc giả - Đăng nhập tại /login]');
    console.log('  • Sạch nợ, sẵn sàng test mượn mới:    0912000005 (Võ Ngọc Hân)');
    console.log('  • Test gia hạn & chặn gia hạn queue:  0912000006 (Đặng Gia Bảo - S004-01)');
    console.log('  • Test đạt giới hạn tối đa 3/3 cuốn:  0912000001 (Trần Văn An)');
    console.log('  • Test cảnh báo nợ phạt 15.000đ:      0912000003 (Lê Hoàng Cường)');
    console.log('  • Test tài khoản bị khóa & quá hạn:   0912000002 (Nguyễn Thị Bình)');
    console.log('=========================================================================\n');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi nạp dữ liệu mẫu:', error);
    process.exit(1);
  }
};

seedData();
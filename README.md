# 📚 Hệ Thống Đăng Ký Mượn Sách Online (MEVN Stack + AI Assistant)

Hệ thống quản lý thư viện và đăng ký mượn sách trực tuyến toàn diện, được xây dựng theo kiến trúc **MEVN Stack** (MongoDB, Express.js, Vue.js 3, Node.js) kết hợp với **Trợ lý Thư viện AI** (FastAPI + Groq LLM) hỗ trợ tra cứu kho sách thời gian thực và đặt mượn nhanh chóng.

---

## ✨ Tính năng nổi bật

### 1. Cổng Độc giả (Client Portal)
* **Tra cứu & Khám phá kho sách:** Tìm kiếm đa tiêu chí (tên sách, mã sách, tác giả), lọc theo thể loại, nhà xuất bản, năm xuất bản, tình trạng còn sách và sắp xếp linh hoạt.
* **Quản lý bản sao vật lý minh bạch:** Xem chi tiết từng bản sao của đầu sách (mã bản sao, tình trạng vật lý, trạng thái lưu thông).
* **Đăng ký mượn sách trực tuyến:** Đặt mượn online, tự động kiểm tra điều kiện độc giả (tối đa 3 quyển, không nợ phạt, tài khoản hoạt động).
* **Theo dõi & Gia hạn:** Quản lý lịch sử mượn trả, hủy phiếu khi chưa nhận sách, gia hạn trực tuyến (+7 ngày, tối đa 2 lần) và khai báo mất sách.
* **Tương tác & Hồ sơ cá nhân:** Thả tim lưu danh sách sách yêu thích, cập nhật thông tin cá nhân và đổi mật khẩu.
* **Trợ lý Thư viện AI (Chatbot):** Tích hợp widget chat thông minh giúp hỏi đáp nội quy thư viện, tìm kiếm đầu sách thực tế trong cơ sở dữ liệu và hỗ trợ nút đặt mượn nhanh ngay trong khung chat.

### 2. Cổng Quản trị & Thủ thư (Admin Portal)
* **Bảng điều khiển (Dashboard):** Thống kê tổng quan đầu sách, số lượng phiếu theo trạng thái, biểu đồ phân bổ tình trạng kho sách và danh sách cảnh báo phiếu quá hạn.
* **Quy trình Mượn / Trả khép kín:**
  * Duyệt yêu cầu mượn online (tự động gán mã bản sao sẵn sàng và giữ chỗ trong 48 giờ) hoặc từ chối kèm lý do.
  * Tạo phiếu mượn trực tiếp tại quầy (Walk-in) có tìm kiếm nhanh độc giả và đầu sách.
  * Xác nhận giao sách (hạn mượn 14 ngày) và nghiệm thu trả sách (kiểm tra tình trạng vật lý: nguyên vẹn, rách nhẹ, hư hỏng nặng).
  * Lập biên bản mất sách, tự động tính tiền phạt/bồi thường và xác nhận thu phạt.
* **Quản lý Danh mục & Kho:** Quản lý đầu sách, nhập thêm bản sao vật lý, cập nhật tình trạng từng cuốn sách, quản lý Nhà xuất bản và Thể loại.
* **Quản lý Độc giả & Nhân viên:** Theo dõi công nợ, khóa/mở khóa tài khoản độc giả; phân quyền **Quản lý** (`QuanLy`) và **Thủ thư** (`ThuThu`).

### 3. Tự động hóa & Bảo mật
* **Cron Job tự động (`00:05` mỗi ngày):** Tự động chuyển trạng thái phiếu quá hạn trả sang `QuaHan` và tạm khóa tài khoản độc giả vi phạm; tự động hủy phiếu `DaDuyet` nếu độc giả không đến nhận sách sau 48 giờ và hoàn trả bản sao về trạng thái `SanSang`.
* **Giao dịch toàn vẹn (MongoDB Transactions):** Đảm bảo tính nhất quán dữ liệu khi cập nhật đồng thời phiếu mượn, trạng thái bản sao và thông tin độc giả (có cơ chế fallback cho MongoDB standalone).
* **Bảo mật API:** Xác thực JWT, phân quyền theo vai trò, mã hóa mật khẩu `bcryptjs`, bảo vệ HTTP headers với `helmet`, giới hạn tốc độ truy cập (`express-rate-limit`), kiểm tra dữ liệu đầu vào bằng `Joi` và chống NoSQL/Regex Injection.

---

## 🛠️ Công nghệ sử dụng

| Phân hệ | Công nghệ & Thư viện |
| :--- | :--- |
| **Frontend** | Vue.js 3 (Composition API), Vite, Pinia, Vue Router, Tailwind CSS v4, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js v5, Mongoose, JWT, Bcryptjs, Joi, Node-Cron, Helmet, Express-Rate-Limit |
| **Database** | MongoDB |
| **AI Service** | Python, FastAPI, Uvicorn, Groq SDK (Function Calling / Tool Use + Multi-model Rotation), PyMongo |

---

## 📂 Cấu trúc thư mục

```text
├── ai/                         # Dịch vụ Trợ lý Thư viện AI (Python FastAPI)
│   ├── main.py                 # API /chat, tích hợp Groq LLM & truy vấn MongoDB
│   └── requirements.txt        # Các thư viện Python cần thiết
├── backend/                    # RESTful API Server (Node.js + Express)
│   ├── src/
│   │   ├── config/             # Kết nối cơ sở dữ liệu MongoDB
│   │   ├── controllers/        # Xử lý logic nghiệp vụ (Sách, Mượn trả, Auth, Chat...)
│   │   ├── jobs/               # Cron jobs quét phiếu quá hạn & quá hạn nhận sách
│   │   ├── middlewares/        # Xác thực JWT, phân quyền & validate dữ liệu
│   │   ├── models/             # Mongoose Schemas (Sach, DocGia, NhanVien, TheoDoiMuonSach...)
│   │   ├── routes/             # Định tuyến API
│   │   ├── utils/              # Tiện ích sinh mã tự động (Counter) & escape regex
│   │   └── seed.js             # Script khởi tạo dữ liệu mẫu
│   ├── package.json
│   └── server.js               # Entry point của Backend
└── frontend/                   # Giao diện người dùng SPA (Vue 3 + Tailwind CSS)
    ├── public/                 # Tài nguyên tĩnh (favicon, icons)
    ├── src/
    │   ├── api/                # Cấu hình Axios & Interceptors
    │   ├── components/         # Các component dùng chung (ChatBotWidget, Modals, Toast...)
    │   ├── layouts/            # Layout cổng Độc giả & cổng Quản trị
    │   ├── router/             # Cấu hình Vue Router & Navigation Guards
    │   ├── stores/             # Quản lý trạng thái Pinia (auth, book, borrow)
    │   ├── utils/              # Nhãn hiển thị tiếng Việt & thông báo Toast
    │   └── views/              # Các trang giao diện (Client, Admin, Error)
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## ⚙️ Hướng dẫn cài đặt và chạy dự án

### Yêu cầu hệ thống
* **Node.js** >= 18.x
* **Python** >= 3.10
* **MongoDB** (Local hoặc MongoDB Atlas)
* **Groq API Key** (để sử dụng tính năng Trợ lý Thư viện AI)

### Bước 1: Clone repository
```bash
git clone <url-repository-cua-ban>
cd <ten-thu-muc-du-an>
```

### Bước 2: Cấu hình và khởi chạy Backend
```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend/` với nội dung:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/quanlymuonsach
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
AI_SERVICE_URL=http://localhost:8000/chat
```

Nạp dữ liệu mẫu vào cơ sở dữ liệu (tùy chọn nhưng khuyến nghị để có sẵn tài khoản và sách test):
```bash
npm run seed
```

Khởi chạy Backend server:
```bash
npm run dev
```
> Backend sẽ chạy tại `http://localhost:5000`.

### Bước 3: Cấu hình và khởi chạy AI Service
Mở một terminal mới và di chuyển vào thư mục `ai/`:
```bash
cd ai
python -m venv venv

# Kích hoạt môi trường ảo:
# Trên Windows:
venv\Scripts\activate
# Trên macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Tạo file `.env` trong thư mục `ai/` (hoặc dùng chung biến môi trường):
```env
MONGODB_URI=mongodb://localhost:27017/quanlymuonsach
GROQ_API_KEY=gsk_your_groq_api_key_here
```

Khởi chạy AI Service:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
> AI Service sẽ chạy tại `http://localhost:8000`.

### Bước 4: Cấu hình và khởi chạy Frontend
Mở một terminal mới và di chuyển vào thư mục `frontend/`:
```bash
cd frontend
npm install
npm run dev
```
> Frontend sẽ chạy tại `http://localhost:5173`.

---

## 🔑 Tài khoản trải nghiệm (Sau khi chạy `npm run seed`)

Mật khẩu mặc định cho tất cả tài khoản mẫu là: **`123456`**

### Cổng Quản trị (`/admin/login`)
* **Quản lý (Toàn quyền):** `NV001` / `123456`
* **Thủ thư:** `NV002` / `123456`

### Cổng Độc giả (`/login`)
* **Độc giả hoạt động bình thường (sẵn sàng mượn mới):** `0912000005` (Võ Ngọc Hân)
* **Độc giả test gia hạn & chặn gia hạn khi có hàng chờ:** `0912000006` (Đặng Gia Bảo)
* **Độc giả đã đạt giới hạn 3/3 cuốn:** `0912000001` (Trần Văn An)
* **Độc giả có cảnh báo nợ phạt (15.000đ):** `0912000003` (Lê Hoàng Cường)
* **Độc giả bị khóa do quá hạn & mất sách:** `0912000002` (Nguyễn Thị Bình)

---

## 📜 Nội quy & Quy định nghiệp vụ trong hệ thống

* **Giới hạn mượn:** Tối đa **3 quyển sách** đang mượn hoặc đặt chỗ cùng lúc trên mỗi tài khoản độc giả.
* **Thời hạn giữ chỗ:** **48 giờ** kể từ khi thủ thư duyệt phiếu đăng ký online.
* **Thời hạn mượn tiêu chuẩn:** **14 ngày** kể từ ngày nhận sách tại quầy.
* **Quy định gia hạn:** Tối đa **2 lần**, mỗi lần cộng thêm **7 ngày** (chỉ áp dụng khi chưa quá hạn và không có độc giả khác đang chờ duyệt cho đầu sách đó).
* **Phí phạt & Bồi thường:**
  * Trả trễ hạn: **5.000đ / ngày**.
  * Rách nhẹ: **20%** giá bìa (chuyển bản sao sang trạng thái *Bảo trì*).
  * Hư hỏng nặng: **100%** giá bìa (chuyển bản sao sang *Ngừng lưu thông*).
  * Mất sách: **120%** giá bìa (chuyển bản sao sang *Ngừng lưu thông*).
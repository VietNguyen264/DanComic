# DanComic — Nền tảng Đọc Truyện Online & Bán Sách Truyện

> **Live Demo:** `[Điền link Vercel của bạn tại đây]`

DanComic là ứng dụng web Frontend cho phép người dùng khám phá, đọc truyện tranh online, theo dõi truyện yêu thích, mua sách/tiểu thuyết và quản lý nội dung thông qua trang quản trị (Admin Dashboard). Dự án được xây dựng bằng **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS** và **Ant Design**, sử dụng **MockAPI** làm dữ liệu giả lập và triển khai trên **Vercel**.

---

## Tính năng chính

### Phía Người dùng (User)
- **Trang chủ & Khám phá:** Hiển thị danh mục Tiểu thuyết - Truyện chữ và Truyện tranh nổi bật, hỗ trợ phân trang và lọc theo tab (`Tất cả`, `Truyện hay`,...).
- **Danh sách & Chi tiết:** Xem danh sách sách/truyện và trang chi tiết đầy đủ thông tin (ảnh bìa, thể loại, mô tả, giá bán, đánh giá).
- **Giỏ hàng & Theo dõi:** Thêm sách vào giỏ hàng, lưu danh sách truyện đang theo dõi (lưu trữ trên trình duyệt).
- **Xác thực cơ bản:** Đăng nhập, đăng ký và trang quên mật khẩu, phân quyền giao diện giữa User và Admin.
- **Giao diện Responsive:** Tối ưu hiển thị trên cả Desktop và Mobile, hỗ trợ nút cuộn lên đầu trang (`ScrollToTop`) và trang `404 Not Found`.

### Phía Quản trị (Admin Dashboard)
- **Quản lý Sách & Truyện (CRUD):** Xem, tìm kiếm, thêm mới, chỉnh sửa và xóa dữ liệu trực tiếp qua giao diện bảng (`Ant Design Table` + `Modal Form`).
- **Bảo vệ API qua Next.js Route Handlers:** Các thao tác thêm/sửa/xóa đi qua API trung gian (`/api/books/*`, `/api/comics/*`) để xác thực quyền Admin ở phía server và không lộ thông tin nhạy cảm ra client.

---

## Công nghệ sử dụng

- **Framework:** Next.js 16 (App Router) & React 19
- **Ngôn ngữ:** TypeScript 5
- **Styling & UI:** Tailwind CSS 4, Ant Design 6 (`@ant-design/nextjs-registry`)
- **HTTP Client:** Axios (kèm cơ chế caching 30s & tự động xóa cache sau CRUD)
- **Backend / Data:** MockAPI + Next.js Route Handlers
- **Deploy:** Vercel

---

## Cấu trúc thư mục

```text
├── app/
│   ├── admin/          # Dashboard quản lý sách & truyện (CRUD)
│   ├── api/            # Next.js Route Handlers (Auth & Proxy CRUD tới MockAPI)
│   ├── auth/           # Trang đăng nhập, đăng ký, quên mật khẩu
│   ├── danh-sach/      # Danh sách & chi tiết sách / truyện
│   ├── gio-hang/       # Trang giỏ hàng
│   ├── theo-doi/       # Danh sách truyện đã theo dõi
│   └── lien-he/        # Trang liên hệ
├── components/         # UI Components tái sử dụng (Navbar, Footer, BookGrid,...)
├── context/            # React Context quản lý trạng thái xác thực
├── services/           # Lớp gọi API (book.service.ts, comic.service.ts)
└── utils/              # Cấu hình Axios instance
```

---

## Hướng dẫn chạy local

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình biến môi trường
Tạo file `.env.local` dựa trên `.env.example`:
```env
NEXT_PUBLIC_API_BASE_URL=https://<your-mockapi-id>.mockapi.io
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
```

### 3. Chạy môi trường development
```bash
npm run dev
```
Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt để xem kết quả.

---

## Ảnh chụp màn hình

> *(Gợi ý: Chụp 3 ảnh — Trang chủ, Trang chi tiết, và Admin Dashboard — lưu vào thư mục `public/screenshots/` rồi chèn vào đây để tăng ấn tượng với nhà tuyển dụng.)*

---

## Hướng phát triển tiếp theo

- Tích hợp Backend thực tế (Node.js/NestJS + PostgreSQL/MongoDB) thay cho MockAPI.
- Chuyển cơ chế xác thực sang JWT/Session lưu trong `HttpOnly` Cookie.
- Tận dụng Next.js Server Components (SSR/ISR) cho trang chủ và trang chi tiết để tối ưu SEO.

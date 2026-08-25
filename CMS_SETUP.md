# Fast Byte CMS

Payload CMS được triển khai tách biệt trong thư mục `cms/` để website hiện tại tiếp tục chạy Next.js 14 mà không phải nâng cấp framework.

## Kiến trúc

- Website: `http://localhost:3000`
- Payload Admin và REST API: `http://localhost:3001/admin` và `http://localhost:3001/api`
- Database: PostgreSQL 16
- Website đọc dữ liệu từ biến `PAYLOAD_CMS_URL`
- API công khai chỉ trả về bài viết có `_status=published`

## Chạy ở máy local

Yêu cầu Node.js 20.9 trở lên và Docker Desktop hoặc một PostgreSQL server tương đương.

1. Tạo cấu hình website:

   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Tạo cấu hình CMS nếu chưa có file `cms/.env`:

   ```powershell
   Copy-Item cms/.env.example cms/.env
   ```

3. Thay `PAYLOAD_SECRET` trong `cms/.env` bằng chuỗi ngẫu nhiên dài và không commit file này.

4. Khởi động PostgreSQL:

   ```powershell
   Set-Location cms
   docker compose up -d postgres
   ```

5. Chạy CMS:

   ```powershell
   npm install
   npm run dev
   ```

6. Trong terminal khác, chạy website từ thư mục gốc:

   ```powershell
   npm install
   npm run dev
   ```

7. Mở `http://localhost:3001/admin`. Tài khoản đầu tiên được tạo sẽ có vai trò `admin`.

## Quy trình dành cho content

1. Admin tạo chuyên mục và tài khoản nhân viên với vai trò `editor`.
2. Nhân viên upload ảnh trong **Thư viện ảnh**.
3. Tạo bài viết, điền tiêu đề, mô tả ngắn, ảnh đại diện, chuyên mục và nội dung.
4. Lưu nháp trong quá trình biên tập. Bản nháp không xuất hiện trên website và sitemap.
5. Kiểm tra nhóm trường SEO, sau đó chọn **Publish**.
6. Website cập nhật dữ liệu CMS theo chu kỳ tối đa 5 phút.

Editor có thể quản lý bài viết, chuyên mục và media. Chỉ admin được tạo/xóa tài khoản, thay đổi vai trò, xóa bài viết hoặc xóa media.

## Biến môi trường production

### Website

```env
PAYLOAD_CMS_URL=https://cms.example.com
```

### CMS

```env
DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/DATABASE
PAYLOAD_SECRET=A_LONG_RANDOM_SECRET
PAYLOAD_PUBLIC_SERVER_URL=https://cms.example.com
FRONTEND_URL=https://thuevpsgiare.vn
```

Không dùng tài khoản, mật khẩu hoặc `PAYLOAD_SECRET` mẫu cho production. Media hiện dùng local storage; khi chạy nhiều instance hoặc nền tảng có filesystem tạm thời, cần cấu hình S3-compatible storage trước khi deploy.

## Kiểm tra trước khi deploy

```powershell
npm run build
Set-Location cms
npm run generate:types
npm run lint
npm run build
```

Sau khi có PostgreSQL, kiểm tra thêm: tạo tài khoản đầu tiên, đăng nhập `/admin`, lưu draft, publish một bài thử, gọi `/api/posts`, kiểm tra `/blog/` và `/blog/[slug]/`.

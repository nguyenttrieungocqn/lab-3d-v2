# ChemLab – Phòng thí nghiệm hóa học trực tuyến

## 1. Giới thiệu và mục đích

ChemLab là nền tảng hỗ trợ học tập hóa học trên web, kết hợp kiến thức lý thuyết, mô hình phân tử và mô phỏng thí nghiệm 3D tương tác.

Dự án hướng đến:

- Giúp học sinh quan sát trực quan hiện tượng và diễn biến của phản ứng hóa học.
- Cho phép thay đổi điều kiện phản ứng và khảo sát ảnh hưởng đến tốc độ phản ứng, lượng sản phẩm và thể tích khí.
- Hỗ trợ phân tích đồ thị, nhập/xuất dữ liệu CSV và đối chiếu kết quả mô phỏng với số liệu thực nghiệm.
- Tạo môi trường học tập ảo, hỗ trợ giáo viên minh họa kiến thức và giảm nhu cầu tiếp xúc trực tiếp với hóa chất nguy hiểm.

Mô phỏng có mục đích giáo dục; các thông số động học chưa được hiệu chuẩn bằng thực nghiệm và không thay thế thí nghiệm thật.

## 2. Chức năng chính

- Mô hình hóa phân tử và mô phỏng phản ứng hóa học 3D.
- Điều chỉnh thông số phản ứng, quan sát bọt khí, chất rắn và dung dịch.
- Start, Pause, Resume, Reset; điều chỉnh tốc độ mô phỏng và góc nhìn 3D.
- Hiển thị số liệu, đồ thị động học và hỗ trợ CSV.
- Giữ nguyên các chức năng tài khoản, bài kiểm tra, dashboard và các mô phỏng có sẵn của ChemLab.

### Hai phản ứng được tích hợp

| Phản ứng | Hiện tượng mô phỏng |
|---|---|
| CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O | Chất rắn giảm dần, khí CO₂ thoát ra. |
| FeS + 2HCl → FeCl₂ + H₂S↑ | Chất rắn đen giảm dần, dung dịch lục nhạt và khí H₂S sinh ra. |

**An toàn:** H₂S là khí rất độc. Mô hình FeS chỉ dùng để quan sát ảo, không phải hướng dẫn tiến hành thí nghiệm.

## 3. Công nghệ và cấu trúc

- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS, Three.js 0.160.1.
- Backend: Node.js, Express, Prisma 5.22.0.
- Cơ sở dữ liệu: SQLite.

```text
ChemLab/
├── backend-node/
│   ├── prisma/
│   ├── src/
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── app/chemlab/
│   │   ├── simulation/
│   │   └── _components/reaction-lab/
│   ├── scripts/
│   ├── package.json
│   └── .env
├── INTEGRATION_NOTES.md
└── README.md
```

## 4. Hướng dẫn cài đặt và chạy web

### Bước 1: Chuẩn bị

- Cài [Node.js](https://nodejs.org/) (khuyến nghị Node.js 22 LTS) và [VS Code](https://code.visualstudio.com/).
- Sử dụng trình duyệt hỗ trợ WebGL như Chrome, Edge hoặc Safari.
- Nếu có hai file ZIP, giải nén `ChemLab_Official_Mac_Windows.zip` trước, sau đó giải nén `ChemLab_3D_Integration_Patch.zip` vào cùng thư mục và cho phép ghi đè. Bản patch không phải dự án độc lập.
- Mở thư mục gốc chứa cả `backend-node/` và `frontend/` bằng VS Code.

Kiểm tra Node.js và npm trong Terminal:

```sh
node -v
npm -v
```

### Bước 2: Cấu hình môi trường

Giữ nguyên `.env` và cơ sở dữ liệu của dự án gốc. Kiểm tra các biến cấu hình sau:

| File | Biến môi trường |
|---|---|
| `backend-node/.env` | `DATABASE_URL`, `JWT_SECRET`, `PORT`, `GEMINI_API_KEY` |
| `frontend/.env` | `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CHEMLAB_API_URL` |

Backend mặc định chạy cổng 4000. Nếu đổi cổng, cần cập nhật URL API tương ứng trong frontend. Không công khai `.env`, API key hoặc JWT secret lên GitHub. Không reset database hiện có.

### Bước 3: Chạy Backend

Mở Terminal thứ nhất tại thư mục gốc dự án:

```sh
cd backend-node
npm ci
npx prisma generate
npm run dev
```

Chỉ tiếp tục nếu từng lệnh thành công. Prisma phải được cài từ dependency của dự án (5.22.0), không cài CLI mới nhất thay thế.

Backend mặc định: http://localhost:4000

Giữ Terminal này hoạt động.

### Bước 4: Chạy Frontend

Mở Terminal thứ hai tại thư mục gốc dự án:

```sh
cd frontend
npm ci
npm run dev
```

Frontend mặc định: http://localhost:3000

### Bước 5: Truy cập và sử dụng

1. Mở http://localhost:3000 và đăng nhập bằng tài khoản hiện có.
2. Truy cập [trang mô phỏng](http://localhost:3000/chemlab/simulation).
3. Chọn phản ứng CaCO₃ + HCl hoặc FeS + HCl từ sidebar.
4. Điều chỉnh thông số, nhấn Start, quan sát mô hình và đồ thị. Nhấn Reset để bắt đầu lại.

Ở những lần chạy tiếp theo, chỉ cần chạy `npm run dev` trong hai terminal tương ứng; không cần cài lại dependency nếu không có thay đổi.

## 5. Xử lý lỗi thường gặp

| Lỗi | Cách xử lý |
|---|---|
| `Missing script: dev` | Kiểm tra đang ở thư mục dự án đầy đủ, có `package.json`, không phải thư mục patch riêng. |
| Prisma báo lỗi phiên bản 8 | Chạy `npm ci` thành công trong `backend-node/` trước khi chạy `npx prisma generate`. Kiểm tra bằng `npm ls prisma @prisma/client`. |
| `Cannot find module 'three'` | Chạy `npm ci` trong `frontend/`. |
| `npm ci` báo lockfile không khớp | Kiểm tra đã merge đúng file package và lockfile. Nếu dùng phiên bản dự án khác, có thể chạy `npm install` để đồng bộ lockfile. |
| `Failed to fetch` | Kiểm tra backend đang chạy và URL API trong `.env` frontend. |
| Lỗi database | Kiểm tra `DATABASE_URL` và file SQLite gốc; không tự ý reset hoặc xóa dữ liệu. |
| Mô hình 3D không hiển thị | Kiểm tra WebGL, bật hardware acceleration trong trình duyệt và thử Reset. |

## 6. Kiểm tra bản tích hợp

Sau khi cài dependency, tại thư mục `frontend/` chạy:

```sh
node scripts/check-reaction-lab.cjs
```

Kiểm tra thêm thao tác Start/Pause/Reset, chuyển đổi phản ứng, đồ thị, CSV và các chức năng cũ. Xem `INTEGRATION_NOTES.md` để biết chi tiết kỹ thuật.

Trạng thái xác minh khi đóng gói bản tích hợp: đã kiểm tra logic động học, bảo toàn mol, CSV, nhận diện phản ứng backend và cú pháp mã nguồn; chưa xác minh đầy đủ Next.js runtime, WebGL thực tế và hiệu năng GPU.

## 7. Mã nguồn tham khảo

- [Mô phỏng CaCO₃ – HCl](https://github.com/nguyenttrieungocqn/mo-phong-dong-hoc-caco3-hcl-3d)
- [Mô phỏng FeS – HCl](https://github.com/nguyenttrieungocqn/FeS_HCL/tree/main/Lab3D_FeS_HCl)

Hai mô hình được chuyển đổi và tích hợp vào giao diện ChemLab. Các repository trên là nguồn mô phỏng thành phần, không phải repository của toàn bộ ChemLab.

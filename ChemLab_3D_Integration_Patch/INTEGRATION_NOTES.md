# ChemLab — tích hợp hai mô phỏng phản ứng 3D

Đây là **merge patch**, không phải bản sao toàn bộ ChemLab. Được xây dựng trên archive `ChemLab_Official_Mac_Windows.zip` đã cung cấp. Giữ nguyên mô phỏng mặc định và toàn bộ iframe hiện hữu. Không thay đổi Navbar, MoleculeViewer, API route, controller, Prisma, dữ liệu, `.env`, đăng nhập hay bài kiểm tra.

## 3 bước kiểm tra trên VS Code

1. **Merge và cài dependency.** Sao lưu dự án, giải nén ZIP vào thư mục gốc chứa `frontend/` và `backend-node/` (cho phép chép đè). Dùng Node.js 22 LTS. Trong terminal frontend chạy `npm ci` (hoặc `npm install` nếu lockfile gốc của bạn khác), rồi `node scripts/check-reaction-lab.cjs`. Backend nếu chưa cài dependency thì chạy `npm ci` trong `backend-node/`. Giữ nguyên cấu hình `.env` và database của bản gốc. Không reset/seed database.
2. **Khởi động.** Hai terminal: `cd backend-node` → `npm run dev` (mặc định port 4000); `cd frontend` → `npm run dev` (mặc định port 3000). Truy cập `http://localhost:3000/chemlab/simulation` theo luồng đăng nhập của ChemLab. Chọn CaCO₃ + HCl hoặc FeS + HCl từ sidebar. Thử Start → Pause → Resume, ×1/×5/×10, thay đổi thông số sau Reset. Kiểm tra đồ thị, CSV và bảng chỉ số. Không cần Live Server/CDN cho hai mô phỏng mới.
3. **Kiểm tra WebGL và regression.** Dùng Chrome/Edge/Safari hỗ trợ WebGL: xoay quanh bình, zoom, xác nhận chất rắn/bọt/ống thu khí không bị kính che sai. Reset 30 lần, đổi qua lại hai mô phỏng và các iframe cũ, rời trang rồi quay lại; kiểm tra Console, FPS và bộ nhớ (DevTools); kiểm tra tải lại sau context loss bằng Reset. Thử tạo quiz, chatbot, đăng nhập, dashboard, các chức năng cũ để xác nhận không có regression. Nếu WebGL không khởi tạo được, giao diện vẫn chạy động học và đồ thị; Reset thử tạo context mới. Báo lỗi kèm browser/GPU và stack trace nếu có.

## File thay đổi

- `frontend/app/chemlab/simulation/page.tsx`: thêm hai lựa chọn và dynamic client-only import, giữ nguyên quiz/chatbot/logActivity và iframe hiện tại; thêm bố cục scroll/responsive cho bảng điều khiển.
- `frontend/app/chemlab/_components/reaction-lab/ReactionLab.tsx`: điều khiển React, số liệu, đồ thị SVG, CSV, bảng sai số và vòng đời RAF.
- `.../reaction-lab/kinetics.ts`: CaCO₃ RK4, FeS tích phân theo bán kính, giới hạn mol, Arrhenius, quy đổi khí, mô hình thu khí và CSV.
- `.../reaction-lab/scene.js`, `scene.d.ts`: Three.js adapter dùng chung, typed boundary, bình tam giác, hạt, gợn sóng, FeS có ống dẫn/piston. Vật liệu trong suốt không ghi depth; renderOrder 10/20/21/30/31/40/50; bật renderer.sortObjects. Hạt/gợn dùng pool giới hạn. Khi đổi thông số, Reset hoặc unmount, hủy RAF, ResizeObserver, OrbitControls, geometry/material/texture và renderer/context. Tài nguyên hình học procedural, không fetch cross-origin.
- `frontend/package.json`, `package-lock.json`: pin Three.js 0.160.1 cùng dòng r160 của nguồn; không nâng cấp package cũ. SHA-512 lock entry đối chiếu từ các lockfile công khai độc lập (xem dưới), chưa xác minh trực tiếp tarball do môi trường không có mạng npm.
- `backend-node/src/data/reactionLibrary.js`: thêm FeS trước Fe (lookup cũ dùng substring), bổ sung metadata mô phỏng cho CaCO₃ và FeS. Metadata backend và mặc định frontend được đồng bộ tại thời điểm đóng gói; không thêm API mới, nên nếu thay đổi tham số mặc định cần cập nhật cả hai.
- `frontend/scripts/check-reaction-lab.cjs`: regression test số học và backend lookup, không dùng GPU.

## Nguồn và giới hạn xác minh

- FeS: https://github.com/nguyenttrieungocqn/FeS_HCL/tree/main/Lab3D_FeS_HCl
- CaCO₃: https://github.com/nguyenttrieungocqn/mo-phong-dong-hoc-caco3-hcl-3d
- Đã đọc README, index.html, js/chemistry.js, js/scene.js, js/main.js của cả hai qua raw.githubusercontent.com và trang repo. Git clone trực tiếp thất bại do DNS, nên đây là bản port/adaptation từ các phần nguồn truy cập được, không phải checkout đầy đủ hay sao chép nguyên từng file. UI/chart được xây dựng lại bằng React/SVG theo ChemLab, thay vì giữ chart canvas và CSS riêng. Bảng lỗi FeS hiển thị tối đa 200 dòng để giảm DOM; thống kê dùng toàn bộ dữ liệu. Điều khiển hiệu chỉnh dùng range có giới hạn và bước cố định. WebGL fallback hiển thị thông báo thay cho ảnh SVG cũ. Không tuyên bố tương đương từng pixel hay toàn bộ hành vi chi tiết của hai bản gốc.
- Lockfile checksum đối chiếu: https://github.com/gimoya/glb-extractor/blob/master/package-lock.json và https://github.com/lightest/gpuparticles/blob/main/package-lock.json (Three.js 0.160.1, cùng SHA-512). Package tải từ npm registry chính thức khi cài.
- Đã chạy Node.js 22: test module động học (CaCO₃ dư/thiếu acid, ngưỡng 99,5%, bảo toàn mol; 5 mức FeS, plateau, quy đổi khí, hiệu suất bằng 0), CSV, phân biệt FeS và Fe tại backend. Kiểm tra cú pháp TSX bằng TypeScript transpileModule, kiểm tra strict typecheck riêng kinetics.ts, cú pháp JS, và đối chiếu package-lock để chỉ bổ sung dependency Three.js.
- Chưa cài được dependency (npm offline cache thiếu package, git clone lỗi DNS), chưa chạy Next.js build/dev, backend server, browser/WebGL hoặc đo GPU memory/FPS. Không thể bảo đảm đã xử lý triệt để mọi lỗi render/SSR/regression. Thứ tự alpha blending này là giải pháp theo cảnh, không phải order-independent transparency tổng quát.
- Tham số động học là minh họa chưa được hiệu chuẩn. H₂S rất độc; đây chỉ là mô phỏng ảo, không phải hướng dẫn thực nghiệm. Không dựa vào mùi để nhận biết H₂S.

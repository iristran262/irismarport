# Thủy’s Journey — GitHub Pages export

Bản HTML tĩnh được xuất từ portfolio đang public ngày 18/12/2026.
Không cần npm, framework, build hay máy chủ riêng cho nội dung và hiệu ứng.

## Cách chạy
- Giải nén file ZIP; giữ nguyên cây thư mục.
- Mở index.html bằng trình duyệt để kiểm tra.
- Đăng nội dung trong ZIP lên thư mục gốc của repository GitHub (không đăng nguyên ZIP). Nếu GitHub giới hạn 100 file/lượt, tải file ở root trước, sau đó tải riêng thư mục assets/.
- Trên GitHub: Settings > Pages > Build and deployment > Deploy from a branch; chọn main và /(root), Save. GitHub sẽ cung cấp URL Pages.
- Đảm bảo index.html nằm ngay root cùng các file CSS/JS và assets/. Không đổi tên các file tài nguyên nếu chưa sửa đường dẫn.

## Cấu trúc
- index.html: nội dung, project, thumbnail, link; có thể chỉnh trực tiếp.
- fonts.css, style.css, scrapbook.css, flow.css, extras.css: thiết kế, bố cục, responsive, font và chuyển động.
- app.js: hiệu ứng đếm số, ngôi sao đi theo chuột, sparkle, ngôi sao tương tác, cuộn, phóng ảnh.
- portfolio-runtime.js: hiệu ứng âm thanh, player, xử lý tương tác, cấu hình.
- portfolio-config.js: cấu hình tĩnh, gồm nhạc nền, intro radio, voice, accent, font, thứ tự project.
- assets/: ảnh gốc, font và thư mục audio.
- .nojekyll: yêu cầu GitHub Pages phục vụ file tĩnh trực tiếp.

## Âm thanh
Hai file MP3 gốc do Thanh Thủy cung cấp đã được đóng gói: assets/audio/background.mp3 (nhạc nền, khoảng 70 phút) và assets/audio/radio-intro.mp3 (8,8 giây). Nhạc nền phát lặp sau khi intro kết thúc. Âm thanh chỉ bật khi khách bấm Sound on theo quy định autoplay của trình duyệt. Các hiệu ứng radio mặc định, kira-kira, tiếng chụp ảnh và đếm số được giữ nguyên.
Cấu hình đường dẫn nằm trong portfolio-config.js; hoàn toàn không cần máy chủ ChatGPT để phát audio.

## Giới hạn
Trang quản trị /admin và tính năng upload/lưu trực tiếp vào database không nằm trong bản GitHub tĩnh. Để chỉnh sửa, cập nhật các file rồi commit lại GitHub. Các link TikTok/Facebook/Drive giữ nguyên như web đang public; quyền truy cập vẫn phụ thuộc nền tảng.

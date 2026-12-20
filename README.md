# CSS Override Studio

Tiện ích mở rộng trình duyệt (Chrome Extension **Manifest V3**) giúp bạn chọn trực quan phần tử trên trang web, chỉnh sửa nhanh màu sắc, kích thước, ẩn/hiện phần tử hoặc viết CSS tùy chỉnh, lưu lại và **tự động áp dụng các quy tắc CSS ghi đè** mỗi khi truy cập hoặc tải lại trang.

---

## Tính năng chính

- **Chọn phần tử trực quan (Visual Element Picker)**: Di chuột để làm nổi bật phần tử trên trang web (cách ly bằng Shadow DOM), hiển thị CSS selector và kích thước thực tế, nhấp để chọn hoặc nhấn `Esc` để hủy.
- **Chỉnh sửa nhanh & Xem trước tức thì (Live Preview)**:
  - Chỉnh **Màu chữ**, **Màu nền**, **Cỡ chữ**, **Chiều rộng (Width)**, **Chiều cao (Height)**, **Lề trong (Padding)**, **Lề ngoài (Margin)** và **Ẩn phần tử (`display: none`)**.
  - Hỗ trợ tùy chọn **Ưu tiên cao (`!important`)** để ghi đè các quy tắc có độ ưu tiên cao của trang gốc.
  - Khung nhập **CSS tùy chỉnh** kèm kiểm tra cú pháp trực tiếp trước khi lưu.
- **Lưu & Tự động tải lại khi vào trang**:
  - Lưu quy tắc theo phạm vi **Theo tên miền** (`domain`) hoặc **Chỉ URL hiện tại** (`exact_url`).
  - Tự động nạp CSS từ `document_start` để hạn chế giật/nháy giao diện gốc (FOUC) và duy trì ổn định với `MutationObserver` trên các trang web tải nội dung động (SPA).
- **Quản lý, Tạm dừng & Sao lưu**:
  - Bật/tắt từng quy tắc, bật/tắt áp dụng cho cả trang, sửa/xóa quy tắc hoặc dùng **Đặt lại trang** để khôi phục giao diện gốc ngay lập tức.
  - **Tạm dừng toàn cục** trên thanh công cụ Popup hoặc trang Quản lý (Options).
  - **Xuất JSON** và **Nhập JSON** toàn bộ quy tắc để sao lưu hoặc chuyển sang trình duyệt khác.

---

## Yêu cầu hệ thống & Cài đặt

### Yêu cầu
- Trình duyệt nhân Chromium trên máy tính để bàn (Google Chrome, Microsoft Edge, Brave, v.v.) phiên bản **110 trở lên**.
- Không cần Node.js hay công cụ build — mã nguồn sử dụng Vanilla JavaScript (ES2022) nạp trực tiếp.

### Cài đặt từ mã nguồn (Load unpacked)
1. Tải mã nguồn về máy hoặc clone kho lưu trữ:
   ```bash
   git clone <repo-url>
   cd edit-css-extension
   ```
2. Mở trình duyệt và truy cập trang quản lý tiện ích: `chrome://extensions/` (hoặc `edge://extensions/`).
3. Bật công tắc **Developer mode** (*Chế độ dành cho nhà phát triển*) ở góc trên bên phải.
4. Nhấp **Load unpacked** (*Tải tiện ích đã giải nén*) và chọn thư mục gốc của dự án (`edit-css-extension`).
5. Ghim biểu tượng **CSS Override Studio** (`{ }`) lên thanh công cụ trình duyệt để thao tác nhanh.

---

## Hướng dẫn sử dụng

### 1. Chọn phần tử & Chỉnh sửa CSS trực tiếp
1. Mở một trang web bất kỳ và nhấp vào biểu tượng **CSS Override Studio** trên thanh công cụ.
2. Nhấp **Chọn phần tử trên trang** (`🎯`), sau đó di chuột lên trang web và nhấp vào phần tử muốn chỉnh sửa (nhấn `Esc` nếu muốn hủy).
3. Mở lại Popup của tiện ích: ô **CSS Selector** sẽ được điền sẵn selector của phần tử vừa chọn.
4. Điều chỉnh các thuộc tính nhanh (màu chữ, màu nền, cỡ chữ, width/height, padding/margin, ẩn phần tử) hoặc viết thêm mã vào ô **CSS tùy chỉnh**. Thay đổi sẽ hiển thị xem trước ngay lập tức trên trang.

### 2. Lưu và Tự động áp dụng lại
1. Chọn phạm vi áp dụng: **Theo tên miền** hoặc **Chỉ URL hiện tại**.
2. (Tùy chọn) Nhập **Tên gợi nhớ** cho quy tắc.
3. Nhấp **Lưu quy tắc**. Từ lúc này, mỗi khi bạn tải lại trang hoặc mở lại trang web đó trong phiên làm việc mới, CSS ghi đè sẽ tự động được áp dụng.

### 3. Quản lý, Tạm dừng & Sao lưu dữ liệu
- **Trên Popup**:
  - Dùng công tắc **Áp dụng cho trang** để bật/tắt nhanh toàn bộ quy tắc của trang hiện tại.
  - Bật/tắt, **Sửa** hoặc **Xóa** từng quy tắc trong danh sách **Quy tắc đang lưu**.
  - Nhấp **Đặt lại trang** để xóa toàn bộ quy tắc của trang hiện tại và trả về giao diện gốc.
  - Dùng công tắc trên thanh tiêu đề để **Tạm dừng** toàn bộ tiện ích trên mọi trang.
- **Trên trang Quản lý (`⚙`)**:
  - Tìm kiếm quy tắc theo tên miền, đường dẫn, tên quy tắc hoặc CSS selector.
  - Nhấp **Xuất JSON** để tải về tệp sao lưu `.json` và **Nhập JSON** để khôi phục hoặc gộp bộ quy tắc từ tệp sao lưu.

---

## Cấu trúc dự án

```text
edit-css-extension/
├── manifest.json                   # Cấu hình Chrome Extension Manifest V3
├── icons/                          # Biểu tượng tiện ích (16, 32, 48, 128 px)
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── src/
    ├── shared/                     # Các module dùng chung
    │   ├── url-matcher.js          # Khớp phạm vi domain / exact_url & lọc trang bị hạn chế
    │   ├── css-compiler.js         # Biên dịch StyleRule thành CSS & kiểm tra cú pháp
    │   └── storage.js              # Lưu trữ chrome.storage.local / session & xuất/nhập JSON
    ├── background/
    │   └── service-worker.js       # Cập nhật badge số quy tắc & điều phối trạng thái picker
    ├── content/
    │   ├── selector-generator.js   # Tự động sinh CSS selector duy nhất cho phần tử
    │   ├── picker.js               # Lớp phủ chọn phần tử cách ly bằng Shadow DOM
    │   └── injector.js             # Chèn CSS ở document_start, live preview & MutationObserver
    ├── popup/                      # Giao diện Popup chính
    │   ├── popup.html
    │   ├── popup.css
    │   └── popup.js
    └── options/                    # Trang Quản lý quy tắc & Sao lưu JSON
        ├── options.html
        ├── options.css
        └── options.js
```

---

## Lưu ý & Giới hạn

- **Trang hệ thống bị hạn chế**: Trình duyệt chặn tiện ích can thiệp vào các trang nội bộ như `chrome://`, `chrome-extension://`, `edge://`, `about:`, `view-source:` và Chrome Web Store. Khi mở Popup trên các trang này, tiện ích sẽ hiển thị thông báo trạng thái và cung cấp nút mở trang quản lý.
- **Lưu trữ cục bộ**: Dữ liệu quy tắc và cài đặt được lưu cục bộ trong `chrome.storage.local` của trình duyệt hiện tại (chưa hỗ trợ đồng bộ đám mây liên thiết bị). Hãy dùng tính năng **Xuất JSON** để sao lưu định kỳ nếu cần.
- **Độ ưu tiên CSS**: Mặc định tùy chọn `!important` được bật cho các chỉnh sửa nhanh để đảm bảo quy tắc của bạn ghi đè được inline style hoặc CSS gốc có độ ưu tiên cao.

---

## Phát triển & Kiểm thử cục bộ

1. Chỉnh sửa trực tiếp các tệp trong `src/` hoặc `manifest.json`.
2. Truy cập `chrome://extensions/` và nhấp nút **Reload** (biểu tượng làm mới) trên thẻ **CSS Override Studio**.
3. Kiểm thử các luồng chính theo hướng dẫn tại [quickstart.md](specs/001-css-override-extension/quickstart.md).

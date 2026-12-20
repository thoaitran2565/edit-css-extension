# Feature Specification: Project Git README Documentation

**Feature Branch**: `002-project-readme`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Tạo file Readme cho git của dự án"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hiểu nhanh mục đích và tính năng của dự án khi truy cập kho mã nguồn (Priority: P1)

Một người dùng hoặc nhà phát triển mới truy cập trang chính của kho lưu trữ Git muốn nắm bắt ngay trong vài giây đầu tiên tiện ích này làm gì, giải quyết vấn đề gì và có những tính năng nổi bật nào.

**Why this priority**: Trang README là điểm chạm đầu tiên trên Git; nếu người xem không hiểu nhanh giá trị và tính năng chính, họ sẽ rời đi mà không cài đặt hay sử dụng thử.

**Independent Test**: Có thể kiểm thử độc lập bằng cách cho một người chưa từng biết đến dự án đọc phần mở đầu và danh sách tính năng trong tài liệu, sau đó họ có thể tóm tắt đúng công dụng chính và ít nhất 3 tính năng cốt lõi của tiện ích.

**Acceptance Scenarios**:

1. **Given** người dùng mở trang chủ kho Git của dự án, **When** đọc phần đầu của tài liệu README, **Then** họ thấy rõ tên dự án, mô tả ngắn gọn mục đích (chỉnh sửa, lưu và tự động áp dụng CSS ghi đè cho trang web) và các tính năng chính.
2. **Given** người dùng muốn biết tiện ích hỗ trợ những thao tác nào, **When** xem mục tính năng, **Then** các khả năng như chọn phần tử trực quan, chỉnh sửa thuộc tính nhanh, viết CSS tùy chỉnh, lưu theo tên miền/URL, bật/tắt/tạm dừng và sao lưu dữ liệu được trình bày rõ ràng, dễ quét bằng mắt.

---

### User Story 2 - Cài đặt và chạy thử tiện ích trên trình duyệt (Priority: P1)

Một người dùng muốn tải mã nguồn về máy và cài đặt tiện ích lên trình duyệt nhân Chromium (như Google Chrome) để sử dụng ngay mà không phải tự dò tìm cách nạp tiện ích.

**Why this priority**: Dự án hiện là tiện ích trình duyệt cài đặt trực tiếp từ mã nguồn cục bộ; hướng dẫn cài đặt rõ ràng là điều kiện bắt buộc để bất kỳ ai cũng có thể dùng thử thành công.

**Independent Test**: Có thể kiểm thử độc lập bằng cách làm theo từng bước hướng dẫn cài đặt trên một trình duyệt Chrome sạch và xác nhận tiện ích xuất hiện, hoạt động bình thường trên thanh công cụ.

**Acceptance Scenarios**:

1. **Given** người dùng đã tải hoặc clone kho mã nguồn về máy tính, **When** làm theo mục Hướng dẫn cài đặt trong README, **Then** người dùng có thể bật chế độ nhà phát triển trên trình duyệt và nạp thư mục dự án thành công mà không cần bước phỏng đoán thêm.
2. **Given** người dùng gặp trang nội bộ trình duyệt bị hạn chế, **When** đọc phần lưu ý cài đặt/sử dụng, **Then** họ hiểu trước được phạm vi hoạt động hợp lệ của tiện ích.

---

### User Story 3 - Tra cứu hướng dẫn sử dụng các luồng chính và quản lý dữ liệu (Priority: P2)

Sau khi cài đặt xong, người dùng muốn xem hướng dẫn từng bước cho các thao tác thường dùng: chọn phần tử để sửa giao diện, lưu quy tắc cho tên miền hoặc đường dẫn cụ thể, quản lý/tạm dừng quy tắc, và sao lưu/khôi phục dữ liệu sang máy khác.

**Why this priority**: Giúp người dùng khai thác đầy đủ giá trị của tiện ích ngay từ lần đầu sử dụng và tránh mất dữ liệu tùy chỉnh khi đổi trình duyệt.

**Independent Test**: Có thể kiểm thử độc lập bằng cách thực hiện theo hướng dẫn sử dụng để tạo, lưu, bật/tắt, xuất và nhập lại một quy tắc CSS trên một trang web mẫu.

**Acceptance Scenarios**:

1. **Given** người dùng vừa cài xong tiện ích, **When** làm theo mục Hướng dẫn sử dụng trong README, **Then** họ hoàn thành được quy trình chọn phần tử, chỉnh sửa xem trước, lưu và tải lại trang để kiểm chứng kết quả.
2. **Given** người dùng muốn chuyển bộ quy tắc sang thiết bị khác, **When** xem mục quản lý & sao lưu, **Then** họ biết cách mở trang quản lý để xuất và nhập tệp sao lưu.

---

### User Story 4 - Nắm bắt tổng quan cấu trúc dự án để tham gia đóng góp (Priority: P3)

Một cộng tác viên hoặc người bảo trì dự án mở kho mã nguồn để tìm hiểu cách tổ chức thư mục và các thành phần chính trước khi sửa lỗi hoặc phát triển thêm tính năng.

**Why this priority**: Hỗ trợ bảo trì lâu dài và mở rộng cộng tác, nhưng không cấp thiết bằng việc giúp người dùng cuối hiểu, cài đặt và dùng được sản phẩm.

**Independent Test**: Có thể kiểm thử độc lập bằng cách đối chiếu sơ đồ cấu trúc trong README với cây thư mục thực tế của kho mã nguồn để xác nhận khớp 100%.

**Acceptance Scenarios**:

1. **Given** cộng tác viên mở README để tìm hiểu mã nguồn, **When** xem mục Cấu trúc dự án, **Then** họ thấy danh sách các thư mục/nhóm thành phần chính kèm vai trò của từng phần khớp với thực tế dự án.

### Edge Cases

- Người đọc không rành kỹ thuật hoặc lần đầu cài tiện ích ngoài cửa hàng trực tuyến có thể không biết vị trí trang quản lý tiện ích của trình duyệt: tài liệu cần nêu rõ đường dẫn truy cập và tên nút thao tác chuẩn.
- Cấu trúc kho mã nguồn có thể thay đổi trong tương lai: phần mô tả cấu trúc cần bám sát thực tế hiện tại và dễ cập nhật.
- Nội dung tài liệu cần hiển thị sạch sẽ, không có liên kết hỏng hoặc mục giữ chỗ (placeholder) chưa điền.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tài liệu README PHẢI đặt tại thư mục gốc của kho lưu trữ (`README.md`) với ngôn ngữ rõ ràng, nhất quán (tiếng Việt, đồng bộ với mô tả và giao diện hiện tại của dự án).
- **FR-002**: Tài liệu PHẢI trình bày phần giới thiệu tổng quan (tên dự án, mục đích cốt lõi) và danh sách các tính năng chính của tiện ích.
- **FR-003**: Tài liệu PHẢI cung cấp hướng dẫn cài đặt từng bước trên trình duyệt nhân Chromium từ mã nguồn cục bộ, bao gồm yêu cầu tối thiểu và cách nạp thư mục dự án.
- **FR-004**: Tài liệu PHẢI cung cấp hướng dẫn sử dụng cho các luồng chính: chọn phần tử trực quan & xem trước, lưu theo phạm vi tên miền hoặc đường dẫn cụ thể, quản lý/tạm dừng/khôi phục giao diện gốc, và sao lưu/khôi phục dữ liệu.
- **FR-005**: Tài liệu PHẢI mô tả tổng quan cấu trúc thư mục của dự án phản ánh chính xác các thành phần đang tồn tại trong kho mã nguồn.
- **FR-006**: Tài liệu PHẢI nêu rõ các giới hạn hoặc lưu ý sử dụng quan trọng (ví dụ: không can thiệp được các trang hệ thống nội bộ của trình duyệt, dữ liệu lưu cục bộ trên trình duyệt).
- **FR-007**: Mọi liên kết nội bộ, tên nút thao tác và mô tả tính năng trong README PHẢI khớp với hành vi thực tế hiện có của dự án, không chứa nội dung giả định hay tính năng chưa tồn tại.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Người dùng mới có thể hoàn tất việc đọc phần cài đặt và nạp thành công tiện ích lên trình duyệt trong vòng dưới 3 phút.
- **SC-002**: 100% các phần mục bắt buộc (Giới thiệu, Tính năng, Cài đặt, Hướng dẫn sử dụng, Cấu trúc dự án, Lưu ý/Giới hạn) đều hiện diện đầy đủ và không còn nội dung giữ chỗ.
- **SC-003**: 100% tên tính năng, đường dẫn thư mục và thao tác được nhắc đến trong README khớp chính xác với trạng thái hiện tại của dự án.
- **SC-004**: Tài liệu hiển thị đúng định dạng chuẩn Markdown trên giao diện xem trước của các nền tảng Git phổ biến (tiêu đề phân cấp rõ ràng, danh sách, khối mã và liên kết hợp lệ).

## Assumptions

- Tài liệu README được viết bằng tiếng Việt để đồng bộ với ngôn ngữ yêu cầu của người dùng và giao diện hiện tại của tiện ích.
- Dự án được phân phối và cài đặt trực tiếp từ mã nguồn cục bộ trên các trình duyệt nhân Chromium máy tính để bàn (chưa phát hành lên cửa hàng tiện ích trực tuyến).
- Không yêu cầu bổ sung ảnh chụp màn hình nhị phân mới trừ khi người dùng cung cấp sau; có thể dùng cấu trúc trình bày trực quan bằng Markdown chuẩn.

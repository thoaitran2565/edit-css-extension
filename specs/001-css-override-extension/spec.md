# Feature Specification: Web CSS Override Extension

**Feature Branch**: `001-css-override-extension`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "Xây dựng extension chrome dùng để chỉnh sửa css của trang web, ví dụ như muốn chỉnh sửa màu chữ, ẩn phần tử hay điều chỉnh size kích thước, vv. Extension lưu lại và load các css ghi đè khi vào trang"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chỉnh sửa nhanh giao diện phần tử trên trang web (Priority: P1)

Người dùng đang xem một trang web và muốn thay đổi giao diện của một hoặc nhiều phần tử (ví dụ: đổi màu chữ cho dễ đọc, ẩn quảng cáo/khối gây nhiễu, hoặc tăng/giảm kích thước chữ và khung chứa). Người dùng mở tiện ích, chọn trực tiếp phần tử trên trang (hoặc nhập bộ chọn phần tử), điều chỉnh các thuộc tính hiển thị phổ biến hoặc viết quy tắc CSS tùy chỉnh, và thấy kết quả thay đổi ngay lập tức trên trang.

**Why this priority**: Đây là giá trị cốt lõi của tiện ích — giúp người dùng tùy biến trực quan giao diện trang web đang xem ngay lập tức mà không cần thao tác phức tạp trên công cụ lập trình.

**Independent Test**: Có thể kiểm thử độc lập bằng cách mở một trang web bất kỳ, kích hoạt tiện ích, chọn một phần tử, thay đổi màu chữ / ẩn phần tử / đổi kích thước và xác nhận giao diện trên trang cập nhật ngay theo thay đổi.

**Acceptance Scenarios**:

1. **Given** người dùng đang mở một trang web bất kỳ và mở tiện ích, **When** người dùng bật chế độ chọn phần tử và di chuột qua trang, **Then** phần tử dưới con trỏ được làm nổi bật để nhận biết vùng đang chọn.
2. **Given** người dùng đã nhấp chọn một phần tử trên trang, **When** người dùng thay đổi màu chữ, màu nền, kích thước (chiều rộng, chiều cao, cỡ chữ, khoảng cách) hoặc chọn ẩn phần tử, **Then** thay đổi được áp dụng và hiển thị ngay lập tức trên trang web.
3. **Given** người dùng muốn tùy biến nâng cao hơn các tùy chọn nhanh, **When** người dùng nhập hoặc chỉnh sửa trực tiếp mã CSS tùy chỉnh cho phần tử hoặc trang hiện tại, **Then** các quy tắc hợp lệ được áp dụng ngay lên trang và có thông báo rõ ràng nếu cú pháp không hợp lệ.

---

### User Story 2 - Lưu và tự động tải lại CSS ghi đè khi truy cập trang (Priority: P1)

Sau khi chỉnh sửa giao diện ưng ý, người dùng lưu lại các quy tắc CSS ghi đè cho trang web đó. Khi người dùng tải lại trang, mở tab mới tới cùng trang web, hoặc đóng mở lại trình duyệt và truy cập lại, tiện ích tự động tải và áp dụng các quy tắc đã lưu để giao diện luôn giữ đúng thiết lập của người dùng.

**Why this priority**: Nếu không lưu và tự động áp dụng lại khi vào trang, mọi chỉnh sửa sẽ mất sau khi tải lại trang, khiến tiện ích mất đi tính thực dụng hàng ngày.

**Independent Test**: Có thể kiểm thử độc lập bằng cách lưu một quy tắc (ví dụ: ẩn một khối hoặc đổi màu tiêu đề) trên một trang web, tải lại trang hoặc mở lại ở tab mới và xác nhận giao diện ghi đè vẫn được áp dụng tự động.

**Acceptance Scenarios**:

1. **Given** người dùng đã tạo các chỉnh sửa CSS trên một trang web, **When** người dùng lưu lại thay đổi, **Then** bộ quy tắc được lưu gắn với tên miền (hoặc địa chỉ trang) tương ứng và vẫn tồn tại sau khi khởi động lại trình duyệt.
2. **Given** một trang web đã có quy tắc CSS ghi đè được lưu và đang ở trạng thái bật, **When** người dùng truy cập mới hoặc tải lại trang web đó, **Then** tiện ích tự động áp dụng các quy tắc CSS đã lưu ngay khi trang được tải.
3. **Given** một quy tắc đã lưu áp dụng cho trang web, **When** trang web thay đổi nội dung động hoặc tải thêm phần tử khớp với bộ chọn sau khi trang đã mở, **Then** các phần tử mới khớp bộ chọn vẫn nhận được kiểu dáng ghi đè tương ứng.

---

### User Story 3 - Quản lý, bật/tắt và khôi phục các quy tắc CSS đã lưu (Priority: P2)

Người dùng muốn xem danh sách các trang web hoặc quy tắc CSS đã lưu, tạm thời bật/tắt ghi đè để so sánh với giao diện gốc, chỉnh sửa lại quy tắc cũ, hoặc xóa bỏ khi không còn cần thiết.

**Why this priority**: Giúp người dùng kiểm soát hoàn toàn các thay đổi theo thời gian, dễ dàng xử lý khi trang web gốc thay đổi bố cục hoặc khi muốn tạm xem giao diện mặc định.

**Independent Test**: Có thể kiểm thử độc lập bằng cách tạo vài quy tắc cho một hoặc nhiều trang, tắt/bật công tắc áp dụng để kiểm tra trang trở về giao diện gốc rồi áp dụng lại, sau đó chỉnh sửa và xóa quy tắc.

**Acceptance Scenarios**:

1. **Given** người dùng mở tiện ích trên một trang đã có quy tắc lưu, **When** người dùng tắt trạng thái kích hoạt của quy tắc hoặc của toàn bộ trang đó, **Then** trang web trở lại giao diện mặc định ban đầu mà không làm mất dữ liệu quy tắc đã lưu.
2. **Given** người dùng mở danh sách quản lý quy tắc đã lưu, **When** người dùng chọn chỉnh sửa hoặc xóa một quy tắc/trang web, **Then** thay đổi được cập nhật ngay vào bộ nhớ lưu trữ và phản ánh lên trang đang mở (nếu khớp).
3. **Given** người dùng muốn đặt lại giao diện gốc cho một phần tử hoặc toàn trang, **When** người dùng chọn hoàn tác hoặc xóa quy tắc của trang hiện tại, **Then** toàn bộ CSS ghi đè trên trang đó được gỡ bỏ ngay lập tức.

---

### User Story 4 - Tạm dừng nhanh và sao lưu/khôi phục bộ quy tắc (Priority: P3)

Người dùng muốn tạm vô hiệu hóa toàn bộ tiện ích trên tất cả các trang chỉ với một thao tác khi cần kiểm tra sự cố hiển thị, hoặc xuất/nhập danh sách quy tắc để sao lưu và chuyển sang máy khác.

**Why this priority**: Là tính năng bổ trợ nâng cao trải nghiệm và an toàn dữ liệu, không bắt buộc cho luồng sử dụng chính nhưng rất hữu ích cho người dùng lâu dài.

**Independent Test**: Có thể kiểm thử độc lập bằng cách bật chế độ tạm dừng toàn cục để xác nhận mọi trang không bị ghi đè, và thực hiện xuất tệp quy tắc rồi nhập lại trên trạng thái trống.

**Acceptance Scenarios**:

1. **Given** tiện ích đang hoạt động với nhiều trang có quy tắc lưu, **When** người dùng bật chế độ tạm dừng toàn cục, **Then** mọi quy tắc ghi đè tạm ngừng áp dụng cho đến khi người dùng bật lại.
2. **Given** người dùng đã lưu nhiều quy tắc trên nhiều trang web, **When** người dùng xuất dữ liệu và nhập lại ở một phiên bản trình duyệt khác, **Then** toàn bộ danh sách trang web và quy tắc CSS được khôi phục nguyên vẹn.

### Edge Cases

- Khi trang web gốc dùng quy tắc có độ ưu tiên cao (inline style hoặc `!important`), quy tắc ghi đè của người dùng vẫn có cơ chế đảm bảo hiệu lực mong muốn (ví dụ hỗ trợ độ ưu tiên cao cho thuộc tính ghi đè).
- Khi cấu trúc trang web sử dụng khung nội dung lồng nhau hoặc bộ chọn không còn khớp sau khi trang web cập nhật giao diện, tiện ích không gây lỗi trang và vẫn cho phép người dùng chỉnh sửa/xóa quy tắc cũ.
- Khi người dùng truy cập các trang nội bộ của trình duyệt hoặc trang bị trình duyệt hạn chế can thiệp, tiện ích hiển thị thông báo rõ ràng rằng trang này không hỗ trợ chỉnh sửa thay vì báo lỗi khó hiểu.
- Khi người dùng nhập cú pháp CSS sai hoặc chưa hoàn chỉnh, tiện ích không làm hỏng toàn bộ các quy tắc hợp lệ khác và cảnh báo vị trí/trạng thái lỗi.
- Khi một trang web có nhiều quy tắc trùng lặp bộ chọn, thứ tự áp dụng được xử lý nhất quán (quy tắc tạo/sửa sau hoặc cụ thể hơn được ưu tiên theo chuẩn CSS).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tiện ích PHẢI cung cấp công cụ chọn phần tử trực quan trên trang web (làm nổi bật khi di chuột và chọn khi nhấp chuột) đồng thời cho phép nhập hoặc chỉnh sửa thủ công bộ chọn phần tử.
- **FR-002**: Tiện ích PHẢI hỗ trợ chỉnh sửa trực quan các thuộc tính phổ biến gồm: màu chữ, màu nền, trạng thái ẩn/hiện phần tử, kích thước chữ, kích thước khung (chiều rộng, chiều cao), và khoảng cách (lề trong, lề ngoài).
- **FR-003**: Tiện ích PHẢI cho phép người dùng nhập và chỉnh sửa quy tắc CSS tùy chỉnh tự do cho phần tử đã chọn hoặc cho toàn trang web.
- **FR-004**: Mọi thay đổi từ trình chỉnh sửa PHẢI được xem trước ngay lập tức trên trang web đang mở.
- **FR-005**: Tiện ích PHẢI lưu trữ các quy tắc CSS ghi đè gắn với phạm vi trang web (mặc định theo tên miền, hỗ trợ tùy chọn khớp theo đường dẫn cụ thể) và duy trì dữ liệu bền vững giữa các phiên làm việc của trình duyệt.
- **FR-006**: Tiện ích PHẢI tự động tải và áp dụng các quy tắc CSS ghi đè đang bật mỗi khi người dùng truy cập hoặc tải lại trang web có phạm vi khớp.
- **FR-007**: Tiện ích PHẢI cho phép người dùng xem danh sách các quy tắc đã lưu, bật/tắt từng quy tắc hoặc toàn bộ quy tắc của một trang, chỉnh sửa và xóa quy tắc.
- **FR-008**: Tiện ích PHẢI cung cấp tùy chọn hoàn tác hoặc gỡ bỏ nhanh toàn bộ ghi đè trên trang hiện tại để khôi phục giao diện gốc.
- **FR-009**: Tiện ích NÊN hỗ trợ bật/tắt tạm dừng hoạt động trên toàn bộ trình duyệt và xuất/nhập bộ quy tắc đã lưu để sao lưu.

### Key Entities

- **SiteRuleSet (Bộ quy tắc theo trang web)**: Đại diện cho tập hợp các tùy chỉnh giao diện gắn với một phạm vi khớp (tên miền hoặc mẫu địa chỉ URL), gồm trạng thái bật/tắt chung, thời gian cập nhật, và danh sách các quy tắc thành phần.
- **StyleRule (Quy tắc CSS ghi đè)**: Đại diện cho một chỉnh sửa cụ thể, gồm bộ chọn phần tử (selector), tập các thuộc tính/giá trị hoặc đoạn mã CSS tùy chỉnh, trạng thái bật/tắt riêng, và ghi chú/tên nhận diện tùy chọn.
- **GlobalSettings (Cài đặt chung)**: Lưu trạng thái hoạt động toàn cục của tiện ích (bật/tắt tạm dừng) và tùy chọn hiển thị mặc định của trình chỉnh sửa.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Người dùng có thể chọn một phần tử bất kỳ trên trang web và áp dụng chỉnh sửa cơ bản (đổi màu, ẩn phần tử, hoặc đổi kích thước) trong vòng dưới 30 giây.
- **SC-002**: 100% quy tắc CSS đã lưu ở trạng thái bật được tự động áp dụng lại khi tải lại trang hoặc mở lại trang trong phiên trình duyệt mới mà không cần người dùng thao tác lại.
- **SC-003**: Thay đổi trên trình chỉnh sửa phản ánh trực tiếp lên trang web gần như tức thì (dưới 200 mili-giây kể từ khi người dùng điều chỉnh giá trị).
- **SC-004**: Người dùng có thể bật/tắt hoặc xóa hoàn toàn các quy tắc ghi đè của một trang để khôi phục 100% giao diện gốc trong tối đa 2 thao tác nhấp chuột.
- **SC-005**: Tiện ích hoạt động ổn định trên các trang web thông thường mà không làm gián đoạn tương tác gốc của trang (cuộn, nhấp liên kết, nhập liệu) khi không ở chế độ chọn phần tử.

## Assumptions

- Tiện ích nhắm tới trình duyệt nhân Chromium (Google Chrome và các trình duyệt tương thích) trên máy tính để bàn.
- Dữ liệu quy tắc CSS được lưu cục bộ trên trình duyệt của người dùng theo mặc định; đồng bộ đám mây liên thiết bị không nằm trong phạm vi phiên bản đầu.
- Phạm vi khớp mặc định khi lưu là theo tên miền (hostname) để các chỉnh sửa nhất quán trên cùng một website, đồng thời người dùng có thể thu hẹp theo đường dẫn URL cụ thể nếu muốn.
- Các trang hệ thống nội bộ của trình duyệt hoặc cửa hàng tiện ích bị trình duyệt chặn can thiệp sẽ được bỏ qua an toàn kèm thông báo trạng thái phù hợp.

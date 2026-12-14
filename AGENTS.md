# AGENTS.md

Tài liệu này ghi lại các quyết định sản phẩm, nghiệp vụ và API chung của dự án. Các quyết định về giao diện người dùng (màu sắc, thẻ card, định dạng ngày/giờ hiển thị, bố cục màn hình) đã được tách sang `.agents/rules/ui-conventions.md` (tự động kích hoạt khi làm việc với `src/**/*.jsx` và `src/**/*.css`).

## Các quyết định nghiệp vụ và dữ liệu

1. **Dữ liệu ngày trong API/CSDL giữ chuẩn `YYYY-MM-DD`**
   - Toàn bộ tham số query, payload JSON và cột `date` trong SQLite dùng `YYYY-MM-DD` (ví dụ `2026-12-14`).
2. **Phòng họp chỉ đọc — không thêm, sửa, xóa phòng**
   - Phòng họp do hành chính quản lý; không tạo UI hay API cho phép `POST`, `PUT`, `PATCH`, `DELETE` tới `/api/rooms` (trả mã `404` hoặc `405`).
3. **Chưa làm đăng nhập — cố định một người dùng thử là `Nam`**
   - Không có màn hình đăng nhập, đăng ký hay chuyển tài khoản; `Lịch của tôi` chỉ hiển thị lịch do `Nam` đặt (không hiện lịch của người khác như `Hà`).
4. **Hủy lịch mềm (`Đã hủy`) — không xóa dòng và giải phóng khung giờ**
   - Khi hủy lịch, đổi trạng thái bản ghi sang `Đã hủy` (không `DELETE`) để cuối tháng thống kê được số lịch bị hủy; lịch mới tạo có trạng thái mặc định `Đã đặt`; lịch `Đã hủy` không còn chiếm giờ trên `Phòng họp` và không chặn đặt lại khung giờ đó.
5. **Hỏi xác nhận trước khi hủy lịch**
   - Mọi thao tác hủy lịch phải qua bước xác nhận trước khi gọi API hủy; từ chối thì giữ nguyên trạng thái `Đã đặt`.
6. **Thông báo lỗi/kết quả từ hệ thống bằng tiếng Việt**
   - Toàn bộ thông báo trả về từ API và thông báo cho người dùng dùng tiếng Việt, không hiện mã lỗi kỹ thuật thô hay tiếng Anh.
7. **Không chép dữ liệu giả từ mockup vào ứng dụng/CSDL**
   - Không đưa ảnh trong `docs/design/` hoặc dữ liệu minh họa không có trong CSDL (như `Ôn tập sprint` ngày `11/12/2026`) vào mã nguồn hoặc seed.

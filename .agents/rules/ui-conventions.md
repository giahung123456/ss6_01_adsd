---
trigger: glob
globs:
  - "src/**/*.jsx"
  - "src/**/*.css"
description: "Quy ước giao diện người dùng (màu #b3121b, thẻ card, ngày DD/MM/YYYY, giờ 24h, tiếng Việt, bố cục theo docs/design/) khi tạo hoặc sửa thành phần trong src/."
---

# Quy ước giao diện (UI Rules)

Áp dụng khi tạo mới hoặc chỉnh sửa giao diện trong `src/**/*.jsx` và `src/**/*.css`. Tham khảo bố cục tại `docs/design/rooms.png` và `docs/design/my-bookings.png` (không sao chép ảnh hay dữ liệu giả trong mockup).

1. **Điều hướng 3 màn hình**: Thanh điều hướng trên cùng gồm tên ứng dụng `Đặt phòng họp` và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
2. **Màu chủ đạo đỏ `#b3121b` (`rgb(179, 18, 27)`)**: Dùng cho nền nút chính, mục điều hướng/bộ lọc đang chọn, tên ứng dụng ở đầu trang và viền/chữ nút `Hủy lịch`.
3. **Danh sách dạng thẻ (card), không dùng `<table>`**: Mọi danh sách trình bày bằng thẻ responsive, tự xếp dọc trên màn hình điện thoại (375px) không tràn ngang.
4. **Định dạng ngày và giờ trên giao diện**: Mọi ngày hiển thị dạng `DD/MM/YYYY` (ví dụ `14/12/2026`), mọi giờ hiển thị dạng 24 giờ `HH:MM` (ví dụ `09:00`, `14:30`), không phụ thuộc locale trình duyệt trên `<input type="date">` hay `<input type="time">` (không hiện `MM/DD/YYYY` hay `AM/PM`).
5. **Bố cục màn `Phòng họp` và `Lịch của tôi`**:
   - `Phòng họp`: có bộ chọn `Ngày: DD/MM/YYYY`, mỗi thẻ phòng hiện tên, `Sức chứa: <số> người`, khung giờ đã đặt (`HH:MM–HH:MM đã đặt`) hoặc `Còn trống cả ngày`, và nút `Đặt phòng này`.
   - `Lịch của tôi`: mỗi thẻ hiện nội dung, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` hoặc `Đã hủy`), chỉ hiện nút `Hủy lịch` khi `Đã đặt` và hỏi xác nhận trước khi hủy.
6. **Ngôn ngữ giao diện**: Toàn bộ nhãn, nút, bộ lọc, trạng thái, thông báo và hộp thoại hiển thị bằng tiếng Việt, không có chữ tiếng Anh.

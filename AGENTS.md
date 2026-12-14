# AGENTS.md

Tài liệu này ghi lại các quyết định sản phẩm và giao diện chưa được thể hiện rõ trong mã nguồn hiện có, tổng hợp từ trao đổi của nhóm và hai ảnh tham khảo trong `docs/design/` (`rooms.png`, `my-bookings.png`). Các chi tiết kỹ thuật và kiểm tra hợp lệ đã có sẵn trong code không lặp lại ở đây.

## Các quyết định cần tuân thủ

1. **Điều hướng 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`)**
   - Thanh điều hướng trên cùng gồm tên ứng dụng `Đặt phòng họp` và 3 mục: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
   - *Kiểm tra trên web*: Mở ứng dụng thấy đủ 3 mục điều hướng; bấm từng mục chuyển đúng sang màn hình tương ứng.

2. **Màu chủ đạo đỏ `#b3121b` cho nút chính và mục đang chọn**
   - Dùng đúng màu `#b3121b` (`rgb(179, 18, 27)`) cho nền nút chính (`Đặt phòng`, `Đặt phòng này`), mục điều hướng đang chọn (chữ và gạch chân), tên ứng dụng ở đầu trang và viền/chữ nút `Hủy lịch`.
   - *Kiểm tra trên web*: Kiểm tra computed style trên nút chính và mục đang chọn đúng `rgb(179, 18, 27)`; khi chuyển tab, màu `#b3121b` chuyển sang mục mới chọn.

3. **Mọi danh sách hiển thị bằng thẻ (card), không dùng bảng, xem tốt trên điện thoại**
   - Danh sách trên mọi màn hình (`Phòng họp`, `Lịch của tôi`) đều trình bày bằng thẻ (card), tuyệt đối không dùng `<table>`; bố cục thẻ tự co giãn/xếp dọc trên màn hình điện thoại.
   - *Kiểm tra trên web*: Kiểm tra DOM không có phần tử `<table>` cho danh sách; đặt chiều rộng viewport mức điện thoại (ví dụ 375px), các thẻ xếp dọc đọc rõ và không tràn ngang.

4. **Ngày hiển thị `DD/MM/YYYY`, giờ 24h `HH:MM`, dữ liệu API/CSDL giữ `YYYY-MM-DD`**
   - Mọi ngày hiển thị cho người dùng trên giao diện (nhãn `Ngày: DD/MM/YYYY` ở `Phòng họp`, ô ngày ở `Đặt phòng`, ngày trên thẻ `Lịch của tôi`, thông báo có kèm ngày) viết theo dạng `DD/MM/YYYY` (ví dụ `14/12/2026`), và mọi giờ hiển thị theo định dạng 24 giờ `HH:MM` (ví dụ `09:00`, `14:30`), không phụ thuộc định dạng locale của trình duyệt trên `<input type="date">` hay `<input type="time">` (không hiện `MM/DD/YYYY` hay `AM/PM`); dữ liệu gửi/nhận qua API và lưu trong CSDL vẫn giữ dạng `YYYY-MM-DD` (ví dụ `2026-12-14`).
   - *Kiểm tra trên web*: Ngày hiển thị trên cả 3 màn có dạng `14/12/2026`, giờ ở ô `Từ`/`Đến` hiện `09:00`/`10:00` (không có `AM/PM`), còn payload JSON trong Network tab của các yêu cầu `/api/...` vẫn là `2026-12-14`.

5. **Màn `Phòng họp` xem tình trạng theo ngày và đặt nhanh phòng đó**
   - Có bộ chọn ngày xem (hiển thị dạng `Ngày: DD/MM/YYYY`); mỗi thẻ phòng hiển thị tên phòng, sức chứa (`Sức chứa: <số> người`), các khung giờ đã đặt còn hiệu lực của mọi người dùng trong ngày đó (`HH:MM–HH:MM đã đặt`) hoặc `Còn trống cả ngày`, cùng nút `Đặt phòng này` chuyển sang màn `Đặt phòng` đã chọn sẵn phòng (và ngày đang xem).
   - *Kiểm tra trên web*: Xem ngày `14/12/2026` thấy Phòng Sen có `09:00–10:00 đã đặt`, Phòng Trúc có `13:30–14:30 đã đặt`, Phòng Mai `Còn trống cả ngày`; đổi ngày thì lịch cập nhật theo ngày mới; bấm `Đặt phòng này` mở màn `Đặt phòng` đã chọn sẵn đúng phòng đó.

6. **Phòng họp chỉ đọc — không thêm, sửa, xóa phòng**
   - Phòng họp do hành chính quản lý; ứng dụng không có giao diện và không hỗ trợ API thêm, sửa hoặc xóa phòng.
   - *Kiểm tra trên web*: Không có nút hay biểu mẫu thêm/sửa/xóa phòng trên mọi màn hình; các yêu cầu `POST`, `PUT`, `PATCH`, `DELETE` tới `/api/rooms` đều bị từ chối (404 hoặc 405).

7. **Chưa làm đăng nhập — cố định một người dùng thử là `Nam`**
   - Không có màn hình đăng nhập, đăng ký hay chuyển tài khoản; mở web vào thẳng giao diện làm việc với người dùng cố định là `Nam`.
   - *Kiểm tra trên web*: Truy cập ứng dụng sử dụng được ngay không qua bước đăng nhập; lịch mới đặt xuất hiện ngay trong `Lịch của tôi` của `Nam`.

8. **Màn `Lịch của tôi` chỉ hiển thị lịch của `Nam` kèm nhãn trạng thái**
   - Chỉ liệt kê lịch do `Nam` đặt (không hiện lịch của người khác như `Hà`); mỗi thẻ hiển thị nội dung cuộc họp, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` hoặc `Đã hủy`), và chỉ hiện nút `Hủy lịch` trên thẻ đang `Đã đặt`.
   - *Kiểm tra trên web*: Mở `Lịch của tôi` không thấy lịch `Phỏng vấn` của `Hà`; thẻ đang hiệu lực hiện nhãn `Đã đặt` và có nút `Hủy lịch`, thẻ `Đã hủy` không còn nút `Hủy lịch`.

9. **Hủy lịch đổi trạng thái sang `Đã hủy`, không xóa dòng và giải phóng khung giờ**
   - Khi hủy lịch, cập nhật trạng thái bản ghi thành `Đã hủy` thay vì xóa khỏi CSDL (để cuối tháng thống kê số lịch bị hủy); lịch mới đặt ở màn `Đặt phòng` có trạng thái mặc định `Đã đặt`; lịch đã hủy vẫn hiển thị ở `Lịch của tôi`, không còn chiếm khung giờ trên `Phòng họp` và không chặn việc đặt lại cùng phòng/khung giờ đó.
   - *Kiểm tra trên web*: Hủy một lịch đang `Đã đặt` -> thẻ chuyển sang nhãn `Đã hủy`, ẩn nút `Hủy lịch`, tải lại trang (F5) thẻ vẫn còn với trạng thái `Đã hủy`; sang `Phòng họp` khung giờ đó đã trống và đặt lại đúng phòng/ngày/giờ đó ở màn `Đặt phòng` thành công.

10. **Hỏi xác nhận trước khi hủy lịch**
    - Khi bấm `Hủy lịch`, phải hỏi xác nhận trước khi thực hiện hủy; nếu người dùng từ chối hoặc đóng hộp thoại, lịch giữ nguyên trạng thái `Đã đặt`.
    - *Kiểm tra trên web*: Bấm `Hủy lịch` -> hiện hộp thoại xác nhận; chọn không xác nhận -> lịch vẫn `Đã đặt` (cả sau khi tải lại); bấm lại và xác nhận -> lịch mới chuyển sang `Đã hủy`.

11. **Mọi thông báo cho người dùng đều bằng tiếng Việt**
    - Toàn bộ thông báo kết quả, thông báo lỗi, câu hỏi xác nhận, nhãn trạng thái và nội dung hiển thị cho người dùng phải bằng tiếng Việt, không hiện văn bản tiếng Anh hay mã lỗi kỹ thuật thô.
    - *Kiểm tra trên web*: Thử đặt phòng thành công, nhập thiếu/sai giờ, đặt trùng khung giờ, bấm hủy lịch và duyệt cả 3 màn hình — mọi văn bản và thông báo đều là tiếng Việt.

12. **Không chép tên, ảnh hay dữ liệu giả trong mockup vào ứng dụng**
    - Hai ảnh trong `docs/design/` chỉ để tham khảo bố cục và giao diện; không sao chép ảnh mockup hay dữ liệu minh họa không tồn tại trong CSDL (như lịch `Ôn tập sprint` ngày `11/12/2026` trong `my-bookings.png`) vào mã nguồn hoặc dữ liệu khởi tạo.
    - *Kiểm tra trên web*: Chạy ứng dụng với CSDL mới tạo, màn `Lịch của tôi` chỉ hiển thị đúng dữ liệu thật của `Nam` từ CSDL (`Họp nhóm tuần`, `Demo cho khách`), không xuất hiện `Ôn tập sprint` và ứng dụng không tải ảnh từ `docs/design/`.

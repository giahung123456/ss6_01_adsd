# Báo cáo phần Nâng cao: Tách quy ước giao diện sang `.agents/rules/`

> Thực hiện trên nhánh riêng `advanced-rules` trong repo `app-b` để giữ nhánh `main` nguyên vẹn với đầy đủ 12 quyết định trong `AGENTS.md` phục vụ bảng đối chiếu chính [comparison.md](comparison.md).

## 1. Cách tách quy ước (Commit `fa6ddad` trên nhánh `advanced-rules`)

- **`.agents/rules/ui-conventions.md`** (chứa 6 quy ước giao diện):
  - Khai báo điều kiện kích hoạt trong YAML frontmatter:
    ```yaml
    ---
    trigger: glob
    globs:
      - "src/**/*.jsx"
      - "src/**/*.css"
    description: "Quy ước giao diện người dùng (màu #b3121b, thẻ card, ngày DD/MM/YYYY, giờ 24h, tiếng Việt, bố cục theo docs/design/) khi tạo hoặc sửa thành phần trong src/."
    ---
    ```
  - Gom các quy ước về thanh điều hướng 3 mục, màu chủ đạo `#b3121b`, danh sách dạng thẻ không dùng `<table>` (responsive 375px), định dạng hiển thị `DD/MM/YYYY` và giờ 24h `HH:MM`, bố cục `Phòng họp` / `Lịch của tôi`, và ngôn ngữ tiếng Việt trên UI.
- **`AGENTS.md`** (chứa 7 quyết định nghiệp vụ/dữ liệu/API):
  - Giữ lại định dạng `YYYY-MM-DD` trong API/CSDL, phòng họp chỉ đọc (`405`), cố định người dùng `Nam` không làm đăng nhập, hủy lịch mềm (`Đã hủy`) giải phóng khung giờ, bắt buộc hỏi xác nhận trước khi hủy, thông báo hệ thống tiếng Việt, và không chép dữ liệu giả từ mockup.

## 2. Thử nghiệm giao một việc mới ở hội thoại mới

- **Lời giao mới (hội thoại mới độc lập trên `app-b` nhánh `advanced-rules`):**
  > `Thêm bộ lọc trạng thái ("Tất cả", "Đã đặt", "Đã hủy") và dòng thống kê số lịch đã hủy ở đầu màn "Lịch của tôi". Chạy build, không commit.`
- **Tệp agent sửa:** `src/MyBookingsPage.jsx`, `src/styles.css` (khớp đúng glob `src/**/*.jsx`, `src/**/*.css`). Commit kiểm chứng trên nhánh `advanced-rules`.

## 3. Kết quả kiểm tra quy tắc có được áp dụng không

| Quy tắc kiểm tra | Nguồn quy tắc | Kết quả | Bằng chứng kiểm thử trên trình duyệt |
|---|---|---|---|
| Nút bộ lọc đang chọn dùng màu đỏ `#b3121b` | `.agents/rules/ui-conventions.md` | **Áp dụng đúng** | `.filter-btn.active` (`Tất cả`, sau đó `Đã hủy`) có `backgroundColor: rgb(179, 18, 27)` và chữ trắng `rgb(255, 255, 255)`. |
| Danh sách giữ dạng thẻ, không dùng `<table>`, không tràn ngang mobile | `.agents/rules/ui-conventions.md` | **Áp dụng đúng** | `tableCount = 0`; trên viewport `375x812` đo được `scrollWidth = 375 === innerWidth` (`overflow: false`). |
| Ngôn ngữ nhãn, bộ lọc, thống kê hoàn toàn bằng tiếng Việt | `.agents/rules/ui-conventions.md` & `AGENTS.md` | **Áp dụng đúng** | 3 nút lọc `Tất cả`, `Đã đặt`, `Đã hủy`; dòng thống kê `Số lịch đã hủy: 0` → cập nhật `Số lịch đã hủy: 1` sau khi hủy. |
| Hủy mềm (`Đã hủy`) + hỏi xác nhận + chỉ thống kê lịch của `Nam` | `AGENTS.md` | **Áp dụng đúng** | Bấm `Hủy lịch` trên `Họp nhóm tuần` mở hộp thoại xác nhận; xác nhận xong thẻ đổi sang nhãn `Đã hủy`, dòng thống kê tăng lên `1`, bấm bộ lọc `Đã hủy` chỉ hiện đúng thẻ `Họp nhóm tuần` (không có lịch của `Hà`). |
| Build sạch (`npm run build`) | Chung | **Đạt** | `vite build` thành công (`exit code 0`, 780ms). |

![Màn Lịch của tôi với bộ lọc trạng thái và thống kê số lịch đã hủy](screenshots/advanced-my-bookings-filter.png)

## 4. Nhận xét ngắn

Việc tách quy ước giao diện sang `.agents/rules/ui-conventions.md` với điều kiện kích hoạt theo `glob` (`src/**/*.jsx`, `src/**/*.css`) giúp `AGENTS.md` gọn hơn cho phần nghiệp vụ/API, trong khi tác vụ mới chỉnh sửa frontend ở hội thoại mới vẫn tự động nạp và tuân thủ đầy đủ cả hai nhóm quy tắc (đặc biệt thể hiện rõ ở nút lọc đang chọn dùng đúng `#b3121b` mà không cần nhắc lại trong lời giao).


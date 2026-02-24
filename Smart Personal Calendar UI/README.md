# 📅 Lịch Cá Nhân Thông Minh

Ứng dụng quản lý lịch trình cá nhân hiện đại với tính năng thông minh, được thiết kế cho thiết bị di động.

## ✨ Tính năng chính

### 📆 Quản lý lịch trình
- **Xem lịch theo tháng**: Calendar view với chỉ báo màu sắc theo mức độ công việc
- **Danh sách lịch trình**: Hiển thị chi tiết các lịch trình theo ngày
- **Thêm/Sửa/Xóa**: Quản lý lịch trình dễ dàng với giao diện thân thiện
- **Đánh dấu quan trọng**: Tự động hoặc thủ công đánh dấu lịch trình quan trọng

### 🧠 Tính năng thông minh

#### 1. **Phát hiện xung đột**
- Tự động phát hiện khi các lịch trình chồng chéo về thời gian
- Cảnh báo trực tiếp khi thêm/sửa lịch trình
- Hiển thị danh sách các lịch trình bị xung đột

#### 2. **Đề xuất thời gian**
- Tự động đề xuất thời gian rảnh trong ngày
- Phân tích lịch trình hiện có để tìm khoảng trống phù hợp
- Cho phép sử dụng thời gian đề xuất ngay lập tức

#### 3. **Tự động đánh dấu quan trọng**
- Phát hiện từ khóa: "họp", "phỏng vấn", "thi", "deadline", "urgent", v.v.
- Dựa trên thời lượng: Lịch trình dài hơn 2 giờ
- Dựa trên danh mục: Công việc, Học tập, Họp

#### 4. **Chỉ báo khối lượng công việc**
- **Thấp** (🟢): < 3 giờ hoặc < 3 lịch trình/ngày
- **Trung bình** (🟡): 3-6 giờ hoặc 3-5 lịch trình/ngày
- **Cao** (🟠): 6-10 giờ hoặc 5-8 lịch trình/ngày
- **Quá tải** (🔴): ≥ 10 giờ hoặc ≥ 8 lịch trình/ngày

#### 5. **Đề xuất thời gian nghỉ**
- Phát hiện khi hai lịch trình quá gần nhau (< 15 phút)
- Gợi ý nên có thời gian nghỉ giữa các lịch trình

#### 6. **Nhắc nhở thông minh với âm thanh** 🔔
- Nhắc nhở 15 phút trước lịch trình
- Nhắc nhở 5 phút trước lịch trình
- Nhắc nhở khi lịch trình bắt đầu
- Âm thanh chuông khi có thông báo
- Hiển thị thông báo trên màn hình
- Tích hợp với browser notifications

## 🎨 Giao diện

- **Design mobile-first**: Tối ưu cho điện thoại di động
- **Màu sắc nhẹ nhàng**: Gradient xanh lam/tím (indigo-purple)
- **Icons rõ ràng**: Sử dụng lucide-react
- **Animations mượt mà**: Transitions và fade effects
- **Bottom navigation**: Điều hướng dễ dàng với 3 tab chính

## 🗂️ Danh mục

- Công việc (🔵)
- Học tập (🟣)
- Cá nhân (🟢)
- Họp (🔷)
- Sự kiện (🩷)
- Khác (⚫)

## 💾 Lưu trữ dữ liệu

- Sử dụng **localStorage** để lưu trữ cục bộ
- Không cần đăng nhập
- Dữ liệu được giữ ngay cả khi đóng trình duyệt
- ⚠️ Dữ liệu sẽ bị mất nếu xóa cache của trình duyệt

## 🚀 Cách sử dụng

### Xem lịch
1. Mở ứng dụng để xem calendar tháng
2. Chọn một ngày để xem chi tiết lịch trình
3. Sử dụng mũi tên để chuyển tháng
4. Nhấn "Hôm nay" để quay về ngày hiện tại

### Thêm lịch trình
1. Nhấn nút "+" ở bottom navigation hoặc "Thêm" trên màn hình lịch
2. Điền thông tin:
   - **Tiêu đề** (bắt buộc)
   - **Ngày** (bắt buộc)
   - **Thời gian bắt đầu và kết thúc** (bắt buộc)
   - **Danh mục**
   - **Ghi chú** (tùy chọn)
3. Bật/tắt nhắc nhở thông minh
4. Xem đề xuất thời gian và cảnh báo xung đột
5. Nhấn "Thêm lịch trình"

### Sửa lịch trình
1. Nhấn icon ✏️ trên lịch trình cần sửa
2. Chỉnh sửa thông tin
3. Nhấn "Cập nhật lịch trình"

### Xóa lịch trình
1. Nhấn icon 🗑️ trên lịch trình cần xóa
2. Xác nhận trong dialog
3. Lịch trình sẽ bị xóa vĩnh viễn

### Bật nhắc nhở
1. Khi thêm/sửa lịch trình, bật checkbox "Bật nhắc nhở thông minh"
2. Cho phép thông báo trên trình duyệt khi được yêu cầu
3. Ứng dụng sẽ tự động nhắc nhở vào các thời điểm:
   - 15 phút trước
   - 5 phút trước
   - Khi bắt đầu

## 📱 Thanh điều hướng

- **Lịch** (📅): Xem calendar và danh sách lịch trình
- **Thêm** (➕): Thêm lịch trình mới
- **Cài đặt** (⚙️): Xem thống kê và quản lý dữ liệu

## 🎯 Tips sử dụng

1. **Để ứng dụng nhắc nhở chính xác**, hãy để tab/cửa sổ mở trong trình duyệt
2. **Cho phép notifications** khi trình duyệt hỏi để nhận thông báo ngay cả khi không focus vào tab
3. **Sử dụng đề xuất thời gian** để tránh xung đột lịch trình
4. **Chú ý cảnh báo màu đỏ** trên calendar để tránh quá tải
5. **Backup dữ liệu** bằng cách export hoặc chụp ảnh màn hình định kỳ

## 🔧 Kỹ thuật

- **Framework**: React 18.3 + TypeScript
- **Styling**: Tailwind CSS v4
- **Date handling**: date-fns
- **Icons**: lucide-react
- **State management**: React hooks (useState, useEffect)
- **Storage**: Browser localStorage
- **Notifications**: Web Notifications API + Audio API

## 📝 Ghi chú

- Ứng dụng hoạt động hoàn toàn offline sau khi load lần đầu
- Dữ liệu được lưu trữ cục bộ trên thiết bị
- Không thu thập hay gửi dữ liệu đi đâu
- Phù hợp cho sinh viên và người làm việc cần quản lý lịch trình cá nhân

---

💡 **Mẹo**: Thêm ứng dụng vào màn hình chính của điện thoại để sử dụng như một app native!

# Hướng Dẫn Chia Sẻ Ứng Dụng Trong Mạng Local

## Tổng Quan

Đây là cách nhanh nhất để test ứng dụng trên các thiết bị khác (điện thoại, máy tính bảng, laptop khác) khi chúng được kết nối **cùng một mạng WiFi** với máy tính phát triển của bạn. Phương pháp này không cần internet và có độ trễ rất thấp.

## Điều Kiện Tiên Quyết

- **Cùng Mạng WiFi**: Máy tính và thiết bị di động của bạn phải kết nối vào cùng một mạng WiFi.
- **Cài Đặt Dependencies**: Chạy `npm install` để cài đặt các gói cần thiết.

## Cách Dễ Nhất: Sử Dụng Script `dev:share`

Chúng tôi đã tạo một script tiện lợi để tự động hóa mọi thứ cho bạn.

### Bước 1: Chạy Script

Mở terminal và chạy lệnh:

```bash
npm run dev:share
```

### Bước 2: Xem Kết Quả

Script sẽ khởi động server và hiển thị thông tin truy cập, bao gồm cả mã QR:

```
🌐 LOCAL NETWORK ACCESS
==================================================
📱 Mobile URL: http://192.168.1.100:3000
💻 Local URL:  http://localhost:3000
🔗 IP Address: 192.168.1.100

📱 QR Code for Mobile:

(Mã QR sẽ hiển thị ở đây)

📋 Instructions:
1. Make sure your phone and computer are on the same WiFi
2. Scan the QR code above with your phone camera
3. Or manually enter the Mobile URL in your phone browser

⚠️  Note: Both devices must be on the same network!
==================================================
```

### Bước 3: Truy Cập Từ Điện Thoại

1.  Mở ứng dụng Camera trên điện thoại của bạn.
2.  Quét mã QR hiển thị trong terminal.
3.  Nhấn vào liên kết hiện ra để mở ứng dụng trong trình duyệt.

## Cách Thủ Công

Nếu bạn không muốn sử dụng script `dev:share`, bạn có thể làm theo các bước sau:

### Bước 1: Chạy Server Mobile

```bash
npm run dev:mobile
```

Lệnh này sẽ khởi động server Next.js và cho phép truy cập từ các thiết bị khác trong mạng.

### Bước 2: Tìm Địa Chỉ IP Của Bạn

-   **Windows**: Mở Command Prompt và gõ `ipconfig`. Tìm địa chỉ `IPv4 Address` trong phần `Wireless LAN adapter Wi-Fi`.
-   **macOS**: Mở Terminal và gõ `ifconfig | grep "inet "`. Tìm địa chỉ IP không phải là `127.0.0.1`.
-   **Linux**: Mở Terminal và gõ `hostname -I`.

Giả sử địa chỉ IP của bạn là `192.168.1.100`.

### Bước 3: Truy Cập Từ Điện Thoại

Mở trình duyệt trên điện thoại và nhập: `http://<ĐỊA_CHỈ_IP_CỦA_BẠN>:3000`

Ví dụ: `http://192.168.1.100:3000`

## Xử Lý Sự Cố

### 1. Không thể truy cập từ điện thoại

-   **Kiểm tra lại mạng**: Đảm bảo cả hai thiết bị đều đang ở trên **cùng một mạng WiFi**.
-   **Tường lửa (Firewall)**: Tường lửa trên máy tính của bạn có thể đang chặn kết nối. Thử tạm thời tắt tường lửa của Windows/macOS hoặc thêm một quy tắc để cho phép kết nối đến port 3000.
-   **Mạng công cộng/công ty**: Một số mạng (ví dụ: ở quán cà phê, công ty) có tính năng "Client Isolation" để ngăn các thiết bị giao tiếp với nhau. Trong trường hợp này, bạn sẽ cần dùng [Ngrok](NGROK_SETUP_GUIDE.md).

### 2. Script `dev:share` không hoạt động

-   Đảm bảo bạn đã chạy `npm install`.
-   Kiểm tra xem `concurrently`, `ip`, và `qrcode-terminal` đã được cài đặt trong `node_modules` chưa.

## So Sánh: Local Sharing vs. Ngrok

| Tính năng | Local Sharing (dev:share) | Ngrok (dev:ngrok) |
| :--- | :--- | :--- |
| **Kết nối** | Cùng mạng WiFi | Bất kỳ đâu có internet |
| **Tốc độ** | Rất nhanh | Phụ thuộc vào server Ngrok |
| **URL** | Thay đổi theo IP | Cố định (nếu có tài khoản) |
| **HTTPS** | Không (chỉ HTTP) | Có (tự động) |
| **Chia sẻ** | Chỉ trong mạng nội bộ | Chia sẻ cho bất kỳ ai |
| **Trường hợp dùng**| Test nhanh trên thiết bị cá nhân | Demo cho khách hàng, test webhook |

**Kết luận**: Sử dụng **Local Sharing** cho việc phát triển và kiểm thử hàng ngày. Sử dụng **Ngrok** khi bạn cần chia sẻ ra ngoài internet.

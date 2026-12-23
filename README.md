# 🎄 Đêm Noel nhà LightHuman

Trang chúc Giáng sinh 2026 của **Team Ma Cà Tưng** gửi Anh, Chị, Em nhà LightHuman.

## Câu chuyện
0. **Nhà thờ trong đêm tuyết** – kéo dây chuông 3 lần → cửa nhà thờ mở, bay xuyên qua cửa
1. **Merry Christmas** – logo LightHuman, trăng, phố tuyết
2. **Chuyến bay** – cuộn để ông già Noel cưỡi xe do 5 tuần lộc kéo bay qua mặt trăng (bấm vào xe!)
3. **Điểm danh tuần lộc** – cuộn dọc → trượt ngang từng thẻ, bấm vào mũi đỏ
4. **Cây thông LightHuman** – thắp 5 quả châu, đỉnh cây là logo LightHuman
5. **Bốc quà dự báo 2027**
6. **Thư từ Bắc Cực** – cuộn để mở phong bì
7. **Kết** – tuyết tụ thành logo LightHuman, pháo hoa, đếm ngược năm mới

Easter egg: gõ `hohoho` để mưa quà · lắc điện thoại · chạm chỗ trống để tuyết bung.

## Sửa tên / lời chúc
Mở `script.js`, phần đầu file:
- `TEAM`: biệt danh (`nick`), tên thật (`full`), chức danh vui, lời chúc, màu
- `ORN_POS`: vị trí treo quả châu của từng người trên cây thông
- `VOUCHER`: bật/tắt phiếu quà và tên món quà (mặc định "1 cây kẹo mút + 1 gói snack"). Mỗi máy chỉ có 1 phiếu, lưu trong trình duyệt
- `FORTUNES`: các lời dự báo 2027 (kèm tên icon Phosphor)
Nội dung lá thư nằm trong `index.html` (tìm `paper__body`).

## Chạy thử
```
npx http-server -p 5173 -c-1
```
Mở `http://localhost:5173` (thêm `?skip` để bỏ qua màn nhà thờ khi chỉnh sửa).

## Công nghệ
HTML/CSS/JS thuần · GSAP (ScrollTrigger, SplitText, MotionPath) · Lenis · Canvas · Web Audio (chuông & Jingle Bells tự tổng hợp, không dùng file nhạc).

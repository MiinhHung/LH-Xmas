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
- `VOUCHER`: bật/tắt phần quà trong thiệp và tên món quà (mặc định "1 cây kẹo mút + 1 gói snack")
- `FORTUNES`: các lời dự báo 2027 in trong thiệp
- `CARDS`: lời chúc và màu chữ của 6 tấm thiệp, theo thứ tự 6 hộp quà. Mỗi lần mở trang chỉ bốc được 1 hộp, tải lại trang thì bốc hộp mới
Nội dung lá thư nằm trong `index.html` (tìm `paper__body`).

## Chạy thử
```
npx http-server -p 5173 -c-1
```
Mở `http://localhost:5173` (thêm `?skip` để bỏ qua màn nhà thờ khi chỉnh sửa).

## Công nghệ
HTML/CSS/JS thuần · GSAP (ScrollTrigger, SplitText, MotionPath) · Lenis · Canvas · Web Audio (chuông & Jingle Bells tự tổng hợp, không dùng file nhạc).

## Hình vẽ

Hình được vẽ bằng code, muốn đổi thì sửa rồi xuất lại (cần Python, Pillow, Chrome):

- `python tools/church.py [church|door|town]`: nhà thờ và phố Noel màn mở đầu
- `python tools/gifts.py`: 6 hộp quà dựng 3D (three.js) ở màn bốc quà, nơ và giấy gói của 6 tấm thiệp, hộp quà rơi. Cần mạng khi chạy
- `python tools/art.py card`: cành thông, đèn và cảnh tuyết trang trí 6 tấm phiếu quà
- `python tools/art.py envelope`: phong bì đỏ ở màn thư (thân, nắp, giấy lót, đèn)
- `python tools/art.py [village|tree|items]`: phố, rừng thông, xe trượt, cây thông, hộp quà, phiếu quà… trong `img/art`

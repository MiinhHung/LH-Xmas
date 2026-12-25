# 🎄 Đêm Noel nhà LightHuman

Trang chúc Giáng sinh 2026 của **Team Ma Cà Tưng** gửi Anh, Chị, Em nhà LightHuman.

Tổng hợp quà, phân bổ, câu chúc, thể lệ và cách vận hành: xem [docs](docs/README.md), hoặc mở `docs/tong-hop.html` bằng trình duyệt. Sửa file `.md` xong chạy `node tools/docs.js` để cập nhật trang HTML.

## Câu chuyện
0. **Nhà thờ trong đêm tuyết** – kéo dây chuông 3 lần → cửa nhà thờ mở, bay xuyên qua cửa
1. **Merry Christmas** – logo LightHuman, trăng, phố tuyết
2. **Chuyến bay** – cuộn tới đâu, 5 anh em lần lượt nhảy ra tới đó (người thường, mỗi người một câu) → hô biến thành 5 tuần lộc → xe trượt sà tới, cả đàn kéo ông già Noel bay qua mặt trăng (bấm vào xe!)
3. **Điểm danh tuần lộc** – cuộn dọc → trượt ngang từng thẻ, bấm vào mũi đỏ
4. **Cây thông LightHuman** – thắp 5 quả châu, đỉnh cây là logo LightHuman
5. **Bốc quà Giáng sinh**
6. **Thư từ Bắc Cực** – cuộn để mở phong bì
7. **Kết** – tuyết tụ thành logo LightHuman, pháo hoa, đếm ngược năm mới

Easter egg: gõ `hohoho` để mưa quà · lắc điện thoại · chạm chỗ trống để tuyết bung.

## Sửa tên / lời chúc
Mở `script.js`, phần đầu file:
- `TEAM`: biệt danh (`nick`), tên thật (`full`), chức danh vui, lời chúc, màu
- `SANTA`: tên, chức danh, lời chúc của Sếp Minh (ông già Noel) ở phần điểm danh, thư và màn kết
- `ORN_POS`: vị trí treo quả châu của từng người trên cây thông
- `VOUCHER`: bật/tắt phần quà trong thiệp; tên và số lượng món quà, bánh kẹo nằm trong kho Supabase, cách xem danh sách trúng và đặt lại kho ở `tools/gifts.sql`
- `FORTUNES`: 30 lời chúc lục bát in trong thiệp, mỗi lời gồm câu 6 và câu 8 chữ
- `CARDS`: lời chúc và màu chữ của 6 tấm thiệp, theo thứ tự 6 hộp quà. Mỗi máy chỉ bốc được 1 hộp, tải lại trang vẫn ra thiệp cũ
- `BROS`: câu nói, quần áo của 5 anh em ở màn chuyến bay
- `PLAYLIST`: danh sách nhạc (mã video YouTube, tên bài, ca sĩ)

Nội dung lá thư nằm trong `index.html` (tìm `paper__body`). Thể lệ giải đặc biệt cũng ở đó (tìm `bonus`).

## Chạy thử
```
npx http-server -p 5173 -c-1
```
Mở `http://localhost:5173` (thêm `?skip` để bỏ qua màn nhà thờ khi chỉnh sửa).

## Công nghệ
HTML/CSS/JS thuần · GSAP (ScrollTrigger, SplitText, MotionPath) · Lenis · Canvas · Web Audio (chuông và tiếng động tự tổng hợp) · nhạc nền phát từ YouTube, bấm nút nhạc góc phải để chọn bài hoặc qua bài.

## Hình vẽ

Hình được vẽ bằng code, muốn đổi thì sửa rồi xuất lại (cần Python, Pillow, Chrome):

- `tools/santa.html`: ghép ảnh chân dung (nền trắng) vào ông già Noel, ra `img/art/santa-head.webp` và `sleigh-empty.webp`. Muốn về ông già Noel vẽ tay: trong `index.html` đổi `sleigh-empty.webp` thành `sleigh.webp` và bỏ thẻ ảnh `santa__head`
- `tools/wagon.html`: vẽ 2 xe chở quà nối đuôi `img/art/wagon-1.webp`, `wagon-2.webp` (màu xe, cách chất quà nằm trong `WAGONS`)
- `tools/human.html`: tạo ảnh đầu không sừng `img/team/tl-N-h.webp` từ `tl-N.webp`, chạy lại khi đổi ảnh
- `python tools/church.py [church|door|town]`: nhà thờ và phố Noel màn mở đầu
- `python tools/art.py boxes`: 6 hộp quà ở màn bốc quà và hộp quà rơi, cùng nét với hộp dưới gốc thông (màu giấy, ruy băng trong `PLAIN`, họa tiết trong `WRAP`). Đổi xong chạy thêm `card` và `envelope` để hộp nhỏ trên thiệp, phong bì đổi theo
- `python tools/art.py bonus`: bảng giải đặc biệt hình hộp quà lớn (giấy gói `wrap`, nơ `bow`, dải tuyết `bonus-foot`), khung hộp dựng bằng CSS ở `.bonus`
- `python tools/gifts.py`: nơ và giấy gói của 6 tấm thiệp, dựng 3D (three.js). Cần mạng khi chạy
- `python tools/art.py card`: cành thông, đèn và cảnh tuyết trang trí 6 tấm phiếu quà
- `python tools/art.py envelope`: phong bì đỏ ở màn thư (thân, nắp, giấy lót, đèn)
- `python tools/art.py [village|tree|items]`: phố, rừng thông, xe trượt, cây thông, hộp quà, phiếu quà… trong `img/art`

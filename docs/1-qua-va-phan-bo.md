# Quà và cách phân bổ

Ai bốc cũng nhận **1 món quà + 1 phần bánh kẹo**. Trong đó 10 người may mắn được **thưởng thêm** 1 phần đặc biệt.

## 26 món quà

| Món quà | Số lượng | Tỉ lệ lúc kho còn đủ |
|---|---:|---:|
| 1 chiếc đồng hồ | 13 | 50,0% |
| 1 chiếc nhẫn | 6 | 23,1% |
| 1 chiếc cài tóc xinh | 4 | 15,4% |
| 1 chiếc vòng tay | 3 | 11,5% |
| **Tổng** | **26** | **100%** |

> Có 26 món quà nên kho đủ cho **26 lượt bốc**. Phát hết 26 lượt sẽ dư 4 phần bánh kẹo. Muốn thêm lượt thì phải thêm món quà, cách làm là lệnh số 4 trong `tools/gifts.sql`.

## 10 phần thưởng thêm

| Phần thưởng | Số lượng | Tỉ lệ lúc kho còn đủ |
|---|---:|---:|
| 1 cái ôm nồng cháy với 1 bạn tùy chọn | 4 | 15,4% |
| 1 ly cà phê CEO mời | 3 | 11,5% |
| 1 bữa trưa thân thương cùng CEO | 3 | 11,5% |
| **Tổng** | **10** | **38,5%** |

Phần thưởng rải ngẫu nhiên trong 26 lượt, mỗi người nhiều nhất 1 phần. Bốc hết lượt là phát hết 10 phần.

## 30 phần bánh kẹo

| Bánh kẹo | Số phần |
|---|---:|
| Bánh xốp nhân socola Nabati | 4 |
| Mì Hảo Hảo tôm chua cay | 4 |
| Snack cà phê Akiko Oishi | 3 |
| Snack tôm cay đặc biệt Oishi | 2 |
| Xúc xích Siuto cay Tứ Xuyên | 2 |
| Snack hải sản cay ngọt Bento | 1 |
| Snack hải sản cay dịu Bento | 1 |
| Snack hình cua vị tảo biển Poca | 1 |
| Snack gà quay da giòn Poca Partyz | 1 |
| Snack Poca vị bắp ngọt | 1 |
| Snack vị socola Puff Corn | 1 |
| Snack vị cua Kinh Đô | 1 |
| Snack tôm cay Oishi | 1 |
| Snack hành Oishi Onion Rings | 1 |
| Snack vị tảo biển Lay's | 1 |
| Snack mì bò bít tết Oki Oki | 1 |
| Snack mì ớt cấp độ 1 Enaak | 1 |
| Kẹo dẻo hỗn hợp Orion King hải tặc | 1 |
| Chai Pepsi không calo vị chanh 1,5 lít | 1 |
| Lon Pepsi không calo vị chanh | 1 |
| **Tổng** | **30** |

## Cách chia quà

- **Ngẫu nhiên theo số còn lại.** Món nào còn nhiều thì dễ trúng hơn. Chọn hộp nào cũng có cơ hội như nhau.
- **Trúng là trừ liền.** Cả nhà bốc chung một kho nên không phát lố, kể cả khi nhiều người bấm cùng lúc.
- **Mỗi máy 1 lần.** Tải lại trang vẫn ra đúng món đã trúng.
- **Hết quà thì báo hết.** Người thứ 27 trở đi sẽ thấy dòng "Ông già Noel phát hết quà mất rồi!".

> Trang chỉ nhận ra máy, không nhận ra người. Ai dùng 2 máy hoặc mở trình duyệt ẩn danh vẫn bốc thêm được, nên lúc phát quà nhớ dò tên trong danh sách trúng.

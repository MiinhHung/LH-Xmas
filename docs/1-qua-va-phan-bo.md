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

Thiệp ghi tên vui, lúc phát thì dò cột **Món thật** để đưa đúng món.

| Tên trên thiệp | Món thật | Số phần |
|---|---|---:|
| Bánh Socola Bỉ Cao Cấp | Bánh xốp nhân socola Nabati | 4 |
| Mì Tôm Hùm Thượng Hạng | Mì Hảo Hảo tôm chua cay | 4 |
| Snack Cà Phê Hoàng Gia | Snack cà phê Akiko Oishi | 3 |
| Snack Tôm Hùm Alaska | Snack tôm cay đặc biệt Oishi | 2 |
| Xúc Xích Sườn Hầm Hoàng Gia | Xúc xích Siuto vị sườn hầm bắp Mỹ | 2 |
| Snack Hải Sản Thái Thượng Hạng | Snack hải sản Namprik Thái Bento | 1 |
| Snack Hải Sản Địa Trung Hải | Snack hải sản vị cay Bento | 1 |
| Snack hình cua vị tảo biển Poca | Snack hình cua vị tảo biển Poca | 1 |
| Snack Gà Quay Hoàng Gia | Snack gà quay da giòn Poca Partyz | 1 |
| Snack Bắp Mỹ Thượng Hạng | Snack Poca vị bắp ngọt | 1 |
| Snack Socola Dubai | Snack vị socola Puff Corn | 1 |
| Snack Cua Hoàng Đế | Snack vị cua Kinh Đô | 1 |
| Snack Tôm Hùm Sốt Cay | Snack tôm cay Oishi | 1 |
| Snack Nhẫn Kim Cương | Snack hành Oishi Onion Rings | 1 |
| Snack Rong Biển Nhật Bản | Snack vị tảo biển Lay's | 1 |
| Snack Bò Bít Tết Châu Âu | Snack mì bò bít tết Oki Oki | 1 |
| Snack Mì Cay Hoàng Gia | Snack mì ớt cấp độ 1 Enaak | 1 |
| Kẹo Dẻo Hoàng Gia | Kẹo dẻo hỗn hợp Orion King hải tặc | 1 |
| Champagne Chanh Thượng Hạng | Chai Pepsi không calo vị chanh 1,5 lít | 1 |
| Champagne Chanh Mini | Lon Pepsi không calo vị chanh | 1 |
| **Tổng** | | **30** |

## Cách chia quà

- **Ngẫu nhiên theo số còn lại.** Món nào còn nhiều thì dễ trúng hơn. Chọn hộp nào cũng có cơ hội như nhau.
- **Trúng là trừ liền.** Cả nhà bốc chung một kho nên không phát lố, kể cả khi nhiều người bấm cùng lúc.
- **Mỗi máy 1 lần.** Tải lại trang vẫn ra đúng món đã trúng.
- **Hết quà thì báo hết.** Người thứ 27 trở đi sẽ thấy dòng "Ông già Noel phát hết quà mất rồi!".

> Trang chỉ nhận ra máy, không nhận ra người. Ai dùng 2 máy hoặc mở trình duyệt ẩn danh vẫn bốc thêm được, nên lúc phát quà nhớ dò tên trong danh sách trúng.

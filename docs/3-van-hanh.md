# Đưa lên mạng và phát quà

Trang thật: https://lighthuman-noel.vercel.app

## 1. Đưa bản mới lên trang thật

Đẩy code lên GitHub **không** tự cập nhật trang thật. Người giữ dự án trên Vercel cần chạy 2 lệnh này trong thư mục code:

```
git pull
npx vercel --prod
```

Chạy xong, mở trang thật rồi bấm Ctrl + F5. Thấy 6 hộp quà thắt nơ lấp lánh và phần điểm danh có tiêu đề "Sếp Minh và 5 chú tuần lộc" là đã lên bản mới.

## 2. Bốc thử

Bốc 1 lượt trên trang thật, kiểm tra thiệp có đủ câu chúc, món quà và mã. Bốc thử ở đâu cũng trừ kho thật, kể cả khi chạy trên máy mình.

## 3. Đặt lại kho quà

Kho nằm ở dự án Supabase **LH-Xmas-Gifts**. Mở SQL Editor, dán lệnh số 3 trong `tools/gifts.sql` (bỏ dấu `--` ở đầu dòng lệnh) rồi chạy.

> **Chỉ chạy trước khi gửi link.** Lệnh này xóa hết danh sách trúng. Chạy sau khi mọi người đã bốc là mất dữ liệu phát quà.

Chạy lệnh số 2 để kiểm tra lại, kho phải còn đủ 26 món quà, 30 phần bánh kẹo và 10 phần thưởng.

## 4. Phát quà

1. Người trúng đưa ảnh thiệp có mã `MCT-XXXX`.
2. Chạy lệnh số 1 trong `tools/gifts.sql` để xem ai trúng món gì.
3. Dò mã trên thiệp với danh sách. Khớp mã và món thì phát quà, nhớ xem cột thưởng thêm. Bánh kẹo ghi tên vui, dò món thật ở [bảng bánh kẹo](1-qua-va-phan-bo.md).

Ai không ghi tên lúc bốc thì cột tên để trống, khi đó dò theo mã.

> Repo này đang công khai. Đừng đưa danh sách người trúng hay mật khẩu lên đây.

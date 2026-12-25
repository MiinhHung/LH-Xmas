-- Kho quà chung: dự án Supabase "LH-Xmas-Gifts", bảng private.gifts và private.draws.
-- Dán từng lệnh vào SQL Editor của dự án để chạy.

-- 1. Ai trúng món gì (dò lúc phát quà)
select d.drawn_at at time zone 'Asia/Ho_Chi_Minh' as luc, d.viewer as ten, d.code as ma, g.name as mon
from private.draws d join private.gifts g on g.id = d.gift_id order by d.drawn_at;

-- 2. Mỗi món còn bao nhiêu
select name, remaining, total from private.gifts order by total desc;

-- 3. ĐẶT LẠI KHO VỀ ĐỦ 36 PHẦN: xóa hết danh sách trúng, chỉ chạy trước khi gửi link
-- begin; delete from private.draws; update private.gifts set remaining = total where true; commit;

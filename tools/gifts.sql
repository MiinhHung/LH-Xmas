-- Kho quà chung: dự án Supabase "LH-Xmas-Gifts", bảng private.gifts (36 món quà), private.snacks (30 phần bánh kẹo) và private.draws.
-- Mỗi hộp gồm 1 món quà + 1 phần bánh kẹo, riêng 6 phiếu cà phê / ăn trưa cùng CEO không kèm bánh kẹo.
-- Dán từng lệnh vào SQL Editor của dự án để chạy.

-- 1. Ai trúng món gì (dò lúc phát quà)
select d.drawn_at at time zone 'Asia/Ho_Chi_Minh' as luc, d.viewer as ten, d.code as ma, g.name as mon, s.name as banh_keo
from private.draws d join private.gifts g on g.id = d.gift_id left join private.snacks s on s.id = d.snack_id order by d.drawn_at;

-- 2. Mỗi món còn bao nhiêu
select name, remaining, total from private.gifts union all select name, remaining, total from private.snacks;

-- 3. ĐẶT LẠI KHO VỀ ĐỦ: xóa hết danh sách trúng, chỉ chạy trước khi gửi link
-- begin; delete from private.draws; update private.gifts set remaining = total where true; update private.snacks set remaining = total where true; commit;

-- Kho quà chung: dự án Supabase "LH-Xmas-Gifts", bảng private.gifts (26 món quà), private.snacks (30 phần bánh kẹo),
-- private.bonuses (10 phần thưởng thêm: ôm, cà phê, ăn trưa cùng CEO) và private.draws (danh sách trúng).
-- Ai bốc cũng được 1 món quà + 1 phần bánh kẹo, 10 người may mắn được thưởng thêm. Hết món quà hoặc hết bánh kẹo là hết lượt.
-- Dán từng lệnh vào SQL Editor của dự án để chạy.

-- 1. Ai trúng món gì (dò lúc phát quà)
select d.drawn_at at time zone 'Asia/Ho_Chi_Minh' as luc, d.viewer as ten, d.code as ma, g.name as mon, s.name as banh_keo, b.name as thuong_them
from private.draws d join private.gifts g on g.id = d.gift_id left join private.snacks s on s.id = d.snack_id left join private.bonuses b on b.id = d.bonus_id order by d.drawn_at;

-- 2. Mỗi món còn bao nhiêu
select name, remaining, total from private.gifts union all select name, remaining, total from private.snacks union all select name, remaining, total from private.bonuses;

-- 3. ĐẶT LẠI KHO VỀ ĐỦ: xóa hết danh sách trúng, chỉ chạy trước khi gửi link
-- begin; delete from private.draws; update private.gifts set remaining = total where true; update private.snacks set remaining = total where true; update private.bonuses set remaining = total where true; commit;

-- 4. Thêm quà để có thêm lượt bốc (ví dụ thêm 4 vòng tay; mã món: watch, ring, hairclip, bracelet)
-- update private.gifts set total = total + 4, remaining = remaining + 4 where id = 'bracelet';

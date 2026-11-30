-- PGOS live demo data cleanup
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor) for the
-- project that serves https://pgos-eg0u.onrender.com, AFTER deploying the
-- fixed code. It only touches demo rows. Read every statement before running.
-- The app code already filters these rows out on display, but the live
-- database itself still holds the bad rows, so run this to fix the source.

-- 1. Delete QA / test complaints that show up on the Complaints page
DELETE FROM complaints
WHERE lower(title) LIKE '%qa test%'
   OR lower(title) LIKE '%qa regression%'
   OR lower(title) LIKE '%test complaint%'
   OR lower(description) LIKE '%please ignore%'
   OR lower(description) LIKE '%qa regression test%';

-- 2. Fix the doubled "Room Room 101" text in complaint descriptions
UPDATE complaints
SET description = replace(description, 'Room Room ', 'Room ')
WHERE description LIKE '%Room Room %';

UPDATE complaints
SET title = replace(title, 'Room Room ', 'Room ')
WHERE title LIKE '%Room Room %';

-- 3. Delete the duplicate Aarav Sharma receipt for Oct 2026.
-- Keep RCP-202610-33005 (08 Oct 2026). Delete RCP-202610-00142.
DELETE FROM payments
WHERE receipt_number = 'RCP-202610-00142';

-- 4. Make NOI positive: trim the four demo expense rows so total
-- expenses (58,400) sit below collected rent (73,000).
UPDATE expenses SET amount = 14200
WHERE category ILIKE '%grocer%' AND amount = 28400;
UPDATE expenses SET amount = 9600
WHERE category ILIKE '%electric%' AND amount = 16800;
UPDATE expenses SET amount = 3100
WHERE category ILIKE '%internet%' AND amount = 4500;
UPDATE expenses SET amount = 18400
WHERE category ILIKE '%salar%' AND amount = 32000;

-- 5. Replace stale March 2025 tasks with fresh November 2026 tasks
UPDATE tasks SET due_date = '2026-11-28', created_at = '2026-11-24T10:00:00Z'
WHERE title = 'Replace overhead water tank sensor';
UPDATE tasks SET due_date = '2026-11-29', created_at = '2026-11-25T09:00:00Z'
WHERE title = 'Deep clean vacant Room 102 Bed B';
UPDATE tasks SET due_date = '2026-11-27', created_at = '2026-11-24T10:00:00Z'
WHERE title = 'Distribute March bulk rent receipts';
UPDATE tasks SET title = 'Distribute November bulk rent receipts'
WHERE title = 'Distribute March bulk rent receipts';

-- 6. Property counters must match the bed rows (Royal 18, Silicon 12, Cyber 14)
UPDATE properties SET total_beds = 18, occupied_beds = 15, occupancy_rate = 83
WHERE name = 'Royal Palms Luxury Living';
UPDATE properties SET total_beds = 12, occupied_beds = 10, occupancy_rate = 83
WHERE name = 'Silicon Oasis Co-living';
UPDATE properties SET total_beds = 14, occupied_beds = 10, occupancy_rate = 71
WHERE name = 'Cyber City Elite Stays';

-- 7. Weekly mess menus for Tower A: add Wednesday to Sunday rows
-- (Monday and Tuesday already exist in seed.sql). Adjust building id if
-- your Tower A building id differs from the seed value below.
INSERT INTO mess_menus (building_id, day_of_week, breakfast, lunch, snacks, dinner, special_notes)
VALUES
  ('00000000-0000-4000-8000-000000000011'::uuid, 'Wednesday', 'Aloo Paratha with White Butter, Pickle & Curd', 'Chole Masala, Amritsari Kulcha / Rice, Boondi Raita', 'Pani Puri / Sev Puri stall', 'Chicken Curry (Special) / Shahi Paneer, Biryani Rice, Raita', 'Wednesday Non-Veg Special Feast!'),
  ('00000000-0000-4000-8000-000000000011'::uuid, 'Thursday', 'Upma with Chutney, Toast & Jam, Fruits', 'Moong Dal Khichdi, Kadhi, Papad, Achaar, Bhindi Masala', 'Onion Pakoda & Masala Tea', 'Kadhai Paneer, Yellow Dal, Butter Roti, Veg Pulao', NULL),
  ('00000000-0000-4000-8000-000000000011'::uuid, 'Friday', 'Mysore Masala Dosa, Red Chutney, Sambar', 'Dal Makhani, Mix Veg, Steamed Rice, Garlic Naan', 'French Fries / Maggi with Coffee', 'Fish Curry / Malai Kofta, Jeera Rice, Rumali Roti, Kheer', NULL),
  ('00000000-0000-4000-8000-000000000011'::uuid, 'Saturday', 'Puri Bhaji with Halwa, Masala Buttermilk', 'Veg Fried Rice, Veg Manchurian, Spring Rolls', 'Pav Bhaji with Extra Butter', 'Paneer Tikka Masala, Dal Palak, Phulkas, Rice, Ice Cream', NULL),
  ('00000000-0000-4000-8000-000000000011'::uuid, 'Sunday', 'Chole Bhature with Pickled Green Chillies', 'Hyderabadi Dum Biryani (Chicken / Veg), Mirchi Ka Salan, Raita', 'Filter Coffee / Tea with Cookies', 'Light Khichdi, Aloo Gobi, Roti, Fruit Custard', 'Sunday Mega Biryani Lunch!')
ON CONFLICT (building_id, day_of_week) DO NOTHING;

-- 8. Verify with these checks (all should return 0 except the last two,
-- which should show the corrected totals):
-- SELECT count(*) FROM complaints WHERE lower(title) LIKE '%qa%' OR lower(title) LIKE '%test complaint%';
-- SELECT count(*) FROM payments WHERE receipt_number = 'RCP-202610-00142';
-- SELECT count(*) FROM complaints WHERE description LIKE '%Room Room %';
-- SELECT sum(amount) FROM expenses;
-- SELECT name, total_beds, occupied_beds FROM properties;

-- Patch 4: profil menjadi sumber data "study partner".
--
-- Kenapa: partner belajar bukan entitas terpisah dari user. Setiap pengguna
-- yang mengisi topik, lokasi, dan waktu bisa muncul sebagai partner. Tabel
-- `partners` terpisah hanya akan menduplikasi profil dan membuat dua sumber
-- kebenaran.
--
-- Aman dijalankan berulang kali.

alter table public.profiles
  add column if not exists topics       text[] not null default '{}',
  add column if not exists location     text   not null default '',
  add column if not exists availability text   not null default '',
  -- Jarak tidak masuk akal disimpan di database tanpa koordinat; dipakai
  -- hanya untuk tampilan demo. NULL berarti tidak ditampilkan.
  add column if not exists distance_km  numeric(4,1);

-- Pencarian partner berdasarkan topik.
create index if not exists profiles_topics_idx on public.profiles using gin (topics);

-- Profil yang layak tampil sebagai partner: punya minimal satu topik dan
-- bukan profil kosong.
create or replace view public.study_partners
with (security_invoker = true) as
select
  id,
  handle,
  display_name,
  bio,
  topics,
  location,
  availability,
  distance_km
from public.profiles
where cardinality(topics) > 0;

revoke all on public.study_partners from anon;
grant select on public.study_partners to authenticated;

-- Isi data contoh dipisah ke partners-seed-fixed.sql, karena profiles.id
-- mereferensikan auth.users(id) sehingga perlu membuat user demo lebih dulu.
-- Jalankan supabase/partners-seed-fixed.sql setelah file ini.

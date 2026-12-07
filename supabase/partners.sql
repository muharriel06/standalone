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
create or replace view public.study_partners as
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

grant select on public.study_partners to anon, authenticated;

-- Isi data contoh supaya halaman Partners tidak kosong saat demo.
-- Hanya dijalankan bila belum ada profil dengan handle tersebut.
insert into public.profiles (id, handle, display_name, bio, gender, learning_styles, topics, location, availability, distance_km)
values
  (gen_random_uuid(), 'mayaputri',   'Maya Putri',      'Suka ngulik design system bareng.',        'female', '{structured,evening}', '{Figma,"UI Design",Drawing}',  'Jakarta Selatan', 'Mon–Wed · 18.00–21.00', 2.4),
  (gen_random_uuid(), 'rizkyad',     'Rizky Aditya',    'Fotografi jalanan, film dan digital.',      'male',   '{casual,evening}',     '{Photography,Photoshop,Lightroom}', 'Bandung', 'Tue & Thu · 19.00–22.00', 3.1),
  (gen_random_uuid(), 'claraw',      'Clara Wijaya',    'Content strategy dan branding.',           'female', '{discussion,morning}', '{Instagram Marketing,"Content Strategy",Figma}', 'Jakarta Selatan', 'Weekend · 09.00–12.00', 1.8),
  (gen_random_uuid(), 'bagasp',      'Bagas Pratama',   'Belajar bahasa tiap minggu, konsisten.',   'male',   '{structured,morning}', '{Spanish,English,Drawing}', 'Yogyakarta', 'Wed & Fri · 17.00–20.00', 4.2),
  (gen_random_uuid(), 'nadias',      'Nadia Salsabila', 'Speaking circle dan fotografi.',           'female', '{discussion,evening}', '{Spanish,Photography}', 'Surabaya', 'Daily · 20.00–22.00', 5.5),
  (gen_random_uuid(), 'kevintan',    'Kevin Tan',       'Photoshop, drawing, dan Figma.',           'male',   '{casual,"deep-focus"}', '{Photoshop,Drawing,Figma}', 'Jakarta Pusat', 'Mon & Thu · 18.30–21.30', 6.3),
  (gen_random_uuid(), 'sintam',      'Sinta Maharani',  'Illustrasi dan konten visual.',            'female', '{casual,morning}',     '{Drawing,"Instagram Marketing"}', 'Bandung', 'Tue & Sat · 10.00–13.00', 2.9),
  (gen_random_uuid(), 'dimass',      'Dimas Saputra',   'Figma, foto, dan retouch.',               'male',   '{structured,"deep-focus"}', '{Figma,Photoshop,Photography}', 'Jakarta Selatan', 'Thu–Sat · 19.00–22.00', 1.2)
on conflict (handle) do nothing;

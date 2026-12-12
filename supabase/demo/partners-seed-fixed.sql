-- Patch 4b: data contoh study partner yang MEMENUHI foreign key.
--
-- Masalah sebelumnya: profiles.id mereferensikan auth.users(id), sehingga
-- INSERT dengan gen_random_uuid() selalu gagal "violates foreign key".
--
-- Perbaikan: buat dulu baris di auth.users, baru profilnya, semua dalam satu
-- transaksi. User contoh TIDAK bisa login (password di-set NULL dan
-- email_confirmed_at dikosongkan), jadi hanya berfungsi sebagai data demo.
--
-- Aman dijalankan berulang kali: semua memakai ON CONFLICT DO NOTHING.
--
-- PENTING: jalankan di SQL Editor Supabase (butuh hak tulis ke schema auth).

begin;

-- 1) Akun demo di auth.users.
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('a1000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'maya.putri@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"mayaputri","display_name":"Maya Putri"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rizky.aditya@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"rizkyad","display_name":"Rizky Aditya"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'clara.wijaya@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"claraw","display_name":"Clara Wijaya"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bagas.pratama@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"bagasp","display_name":"Bagas Pratama"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'nadia.salsabila@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"nadias","display_name":"Nadia Salsabila"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kevin.tan@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"kevintan","display_name":"Kevin Tan"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sinta.maharani@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"sintam","display_name":"Sinta Maharani"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dimas.saputra@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"dimass","display_name":"Dimas Saputra"}', now(), now())
on conflict (id) do nothing;

-- 2) Profil dengan topik, lokasi, dan waktu.
insert into public.profiles (id, handle, display_name, bio, gender, learning_styles, topics, location, availability, distance_km)
values
  ('a1000000-0000-4000-8000-000000000001', 'mayaputri',  'Maya Putri',      'Suka ngulik design system bareng.',     'female', '{structured,evening}',      '{Figma,"UI Design",Drawing}',                  'Jakarta Selatan', 'Mon–Wed · 18.00–21.00', 2.4),
  ('a1000000-0000-4000-8000-000000000002', 'rizkyad',    'Rizky Aditya',    'Fotografi jalanan, film dan digital.',  'male',   '{casual,evening}',          '{Photography,Photoshop,Lightroom}',            'Bandung',         'Tue & Thu · 19.00–22.00', 3.1),
  ('a1000000-0000-4000-8000-000000000003', 'claraw',     'Clara Wijaya',    'Content strategy dan branding.',        'female', '{discussion,morning}',      '{Instagram Marketing,"Content Strategy",Figma}','Jakarta Selatan', 'Weekend · 09.00–12.00', 1.8),
  ('a1000000-0000-4000-8000-000000000004', 'bagasp',     'Bagas Pratama',   'Belajar bahasa tiap minggu, konsisten.','male',   '{structured,morning}',      '{Spanish,English,Drawing}',                    'Yogyakarta',      'Wed & Fri · 17.00–20.00', 4.2),
  ('a1000000-0000-4000-8000-000000000005', 'nadias',     'Nadia Salsabila', 'Speaking circle dan fotografi.',        'female', '{discussion,evening}',      '{Spanish,Photography}',                        'Surabaya',        'Daily · 20.00–22.00', 5.5),
  ('a1000000-0000-4000-8000-000000000006', 'kevintan',   'Kevin Tan',       'Photoshop, drawing, dan Figma.',        'male',   '{casual,"deep-focus"}',     '{Photoshop,Drawing,Figma}',                    'Jakarta Pusat',   'Mon & Thu · 18.30–21.30', 6.3),
  ('a1000000-0000-4000-8000-000000000007', 'sintam',     'Sinta Maharani',  'Ilustrasi dan konten visual.',          'female', '{casual,morning}',          '{Drawing,"Instagram Marketing"}',              'Bandung',         'Tue & Sat · 10.00–13.00', 2.9),
  ('a1000000-0000-4000-8000-000000000008', 'dimass',     'Dimas Saputra',   'Figma, foto, dan retouch.',             'male',   '{structured,"deep-focus"}', '{Figma,Photoshop,Photography}',                'Jakarta Selatan', 'Thu–Sat · 19.00–22.00', 1.2)
on conflict (id) do nothing;

commit;

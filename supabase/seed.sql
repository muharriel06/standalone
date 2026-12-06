-- Data awal Standalone. Jalankan SETELAH schema.sql.
-- Berisi katalog kursus dari seed frontend. Data kelas/partner tidak didorong
-- ke sini karena membutuhkan profil (auth.users) sebagai host dan peserta.

insert into public.courses (id, title, author, topic, icon, duration, rating, students)
values
  ('learn-figma',        'Learn Figma',            'Christopher Morgan', 'Figma',               'figma',     '6h 30min', 4.9, 5120),
  ('analog-photography', 'Analog photography',     'Gordon Norman',      'Photography',         'camera',    '3h 15min', 4.7, 1870),
  ('master-instagram',   'Master Instagram',       'Sophie Gill',        'Instagram Marketing', 'instagram', '7h 40min', 4.6, 3410),
  ('basics-of-drawing',  'Basics of drawing',      'Jean Tate',          'Drawing',             'pencil',    '1h 30min', 4.8, 2260),
  ('photoshop-essence',  'Photoshop - Essence',    'David Green',        'Photoshop',           'photoshop', '5h 35min', 4.7, 2980),
  ('spanish-b2',         'Spanish B2',             'Alejandro Velasquez','Spanish',             'spanish',   '8h 20min', 4.8, 2140)
on conflict (id) do nothing;

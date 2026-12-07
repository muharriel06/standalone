-- Patch 4c: isi kolom partner pada profil demo yang sudah terlanjur dibuat.
--
-- Kenapa perlu: trigger handle_new_user membuat baris profiles saat user demo
-- disisipkan, sehingga INSERT ... ON CONFLICT DO NOTHING di seed sebelumnya
-- melewati seluruh data topics/location/availability.
--
-- Skrip ini memakai UPDATE, jadi aman dan idempoten.

begin;

update public.profiles set
  bio = 'Suka ngulik design system bareng.',
  gender = 'female',
  learning_styles = '{structured,evening}',
  topics = '{Figma,"UI Design",Drawing}',
  location = 'Jakarta Selatan',
  availability = 'Mon–Wed · 18.00–21.00',
  distance_km = 2.4
where id = 'a1000000-0000-4000-8000-000000000001';

update public.profiles set
  bio = 'Fotografi jalanan, film dan digital.',
  gender = 'male',
  learning_styles = '{casual,evening}',
  topics = '{Photography,Photoshop,Lightroom}',
  location = 'Bandung',
  availability = 'Tue & Thu · 19.00–22.00',
  distance_km = 3.1
where id = 'a1000000-0000-4000-8000-000000000002';

update public.profiles set
  bio = 'Content strategy dan branding.',
  gender = 'female',
  learning_styles = '{discussion,morning}',
  topics = '{Instagram Marketing,"Content Strategy",Figma}',
  location = 'Jakarta Selatan',
  availability = 'Weekend · 09.00–12.00',
  distance_km = 1.8
where id = 'a1000000-0000-4000-8000-000000000003';

update public.profiles set
  bio = 'Belajar bahasa tiap minggu, konsisten.',
  gender = 'male',
  learning_styles = '{structured,morning}',
  topics = '{Spanish,English,Drawing}',
  location = 'Yogyakarta',
  availability = 'Wed & Fri · 17.00–20.00',
  distance_km = 4.2
where id = 'a1000000-0000-4000-8000-000000000004';

update public.profiles set
  bio = 'Speaking circle dan fotografi.',
  gender = 'female',
  learning_styles = '{discussion,evening}',
  topics = '{Spanish,Photography}',
  location = 'Surabaya',
  availability = 'Daily · 20.00–22.00',
  distance_km = 5.5
where id = 'a1000000-0000-4000-8000-000000000005';

update public.profiles set
  bio = 'Photoshop, drawing, dan Figma.',
  gender = 'male',
  learning_styles = '{casual,"deep-focus"}',
  topics = '{Photoshop,Drawing,Figma}',
  location = 'Jakarta Pusat',
  availability = 'Mon & Thu · 18.30–21.30',
  distance_km = 6.3
where id = 'a1000000-0000-4000-8000-000000000006';

update public.profiles set
  bio = 'Ilustrasi dan konten visual.',
  gender = 'female',
  learning_styles = '{casual,morning}',
  topics = '{Drawing,"Instagram Marketing"}',
  location = 'Bandung',
  availability = 'Tue & Sat · 10.00–13.00',
  distance_km = 2.9
where id = 'a1000000-0000-4000-8000-000000000007';

update public.profiles set
  bio = 'Figma, foto, dan retouch.',
  gender = 'male',
  learning_styles = '{structured,"deep-focus"}',
  topics = '{Figma,Photoshop,Photography}',
  location = 'Jakarta Selatan',
  availability = 'Thu–Sat · 19.00–22.00',
  distance_km = 1.2
where id = 'a1000000-0000-4000-8000-000000000008';

commit;

-- Hasil: harus 8 baris dengan topik terisi.
select handle, display_name, topics, location, availability
from public.study_partners
order by display_name;

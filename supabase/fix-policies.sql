-- Patch untuk project yang sudah menjalankan schema.sql versi sebelumnya.
-- Aman dijalankan berulang kali (drop policy if exists + create).
--
-- Yang diperbaiki: policy SELECT memakai auth.role() = 'authenticated' membuat
-- data komunitas tidak terbaca oleh user login. class_reviews sengaja publik;
-- classes dan class_members tetap hanya untuk user login.

drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes
  for select using (auth.role() = 'authenticated');

drop policy if exists members_read on public.class_members;
create policy members_read on public.class_members
  for select using (auth.role() = 'authenticated');

drop policy if exists reviews_read on public.class_reviews;
create policy reviews_read on public.class_reviews
  for select using (true);

-- profiles: hanya user login (anon tidak diberi GRANT).
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated using (true);

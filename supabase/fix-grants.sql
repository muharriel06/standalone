-- Patch 2: GRANT untuk role anon dan authenticated.
--
-- Kenapa perlu: di Supabase, RLS hanya menyaring BARIS. Tanpa GRANT tingkat tabel,
-- role anon/authenticated ditolak lebih awal dengan "permission denied for table".
-- Schema awal hanya mengandalkan policy, jadi katalog tidak terbaca lewat anon key.
--
-- Aman dijalankan berulang kali.

-- Role yang dipakai Supabase Data API.
grant usage on schema public to anon, authenticated;

-- Review kelas: boleh dibaca tanpa login.
grant select on public.class_reviews to anon, authenticated;

-- Profil: hanya user login (view partner ikut aturan ini). Diubah hanya oleh
-- pemilik lewat policy.
grant select on public.profiles to authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.study_partners to authenticated;

-- Konten komunitas: hanya user login (dibatasi lagi oleh RLS).
grant select on public.classes to authenticated;
grant insert, update, delete on public.classes to authenticated;

grant select on public.class_members to authenticated;
grant insert, delete on public.class_members to authenticated;

grant select, insert, update, delete on public.study_sessions to authenticated;
grant select on public.class_reviews to authenticated;
grant insert, update, delete on public.class_reviews to authenticated;
grant select, insert, delete on public.messages to authenticated;

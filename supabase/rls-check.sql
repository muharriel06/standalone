-- Skrip verifikasi RLS. Jalankan SETELAH schema.sql di Supabase SQL Editor.
-- Semua perubahan di-rollback di akhir, jadi tidak mengotori data.
--
-- Cara pakai: ganti dua UUID di bawah dengan auth.users.id yang benar-benar ada
-- (ambil dari Authentication -> Users).

begin;

-- ---------------------------------------------------------------- data uji
create temp table _t as
select
  :'user_a'::uuid as user_a,
  :'user_b'::uuid as user_b;

insert into public.study_sessions (owner_id, topic, date, time, mode, location)
select user_a, 'RLS probe', '2026-12-30', '19:00', 'Offline', 'Test'
from _t;

do $$
declare
  sess uuid;
  ca uuid := (select user_a from _t);
  cb uuid := (select user_b from _t);
  visible int;
begin
  select id into sess from public.study_sessions where topic = 'RLS probe';

  -- 1) pemilik melihat sesinya sendiri
  perform set_config('request.jwt.claims', json_build_object('sub', ca)::text, true);
  perform set_config('role', 'authenticated', true);
  select count(*) into visible from public.study_sessions where id = sess;
  raise notice 'TEST 1 pemilik melihat sesi sendiri -> % (harus 1)', visible;

  -- 2) user lain tidak melihat sesi itu
  perform set_config('request.jwt.claims', json_build_object('sub', cb)::text, true);
  select count(*) into visible from public.study_sessions where id = sess;
  raise notice 'TEST 2 user lain melihat sesi -> % (harus 0)', visible;

  -- 3) user lain tidak bisa menghapus sesi itu
  delete from public.study_sessions where id = sess;
  raise notice 'TEST 3 baris terhapus oleh user lain -> % (harus 0)', (select count(*) from public.study_sessions where id = sess) = 0;

  -- 4) user lain tidak bisa menulis review atas nama orang lain
  perform set_config('request.jwt.claims', json_build_object('sub', cb)::text, true);
  begin
    insert into public.class_reviews (class_id, user_id, rating)
    select ca, ca, 5;  -- pura-pura jadi user A
    raise notice 'TEST 4 menulis review atas nama orang lain -> BERHASIL (SALAH, seharusnya ditolak)';
  exception when insufficient_privilege or check_violation then
    raise notice 'TEST 4 menulis review atas nama orang lain -> ditolak (benar)';
  end;
end $$;

rollback;

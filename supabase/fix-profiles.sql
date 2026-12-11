-- Patch 3: profil untuk user yang sudah terdaftar tapi belum punya baris profiles.
--
-- Kenapa perlu: user yang dibuat sebelum trigger on_auth_user_created terpasang
-- (atau saat trigger gagal) tidak punya baris di public.profiles. Akibatnya
-- aplikasi jatuh ke nilai default dan data profil tidak pernah tersimpan.
--
-- Jalankan di SQL Editor. Untuk daftar user yang gagal, lihat
-- Authentication -> Users, atau query di bagian akhir.

-- Backfill dari auth.users.
insert into public.profiles (id, handle, display_name)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'handle', 'user-' || substr(u.id::text, 1, 8)),
  coalesce(u.raw_user_meta_data->>'display_name', split_part(u.email, '@', 1))
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

-- Pastikan trigger terpasang dan fungsi bisa menulis ke public.profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, handle, display_name, gender)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'handle', 'user-' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    case
      when new.raw_user_meta_data->>'gender' in ('male', 'female')
      then new.raw_user_meta_data->>'gender'
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

grant usage on schema public to supabase_auth_admin;
grant insert on public.profiles to supabase_auth_admin;

-- Hasil: harus ada satu baris per user di Authentication -> Users.
select u.email, p.handle, p.display_name
from auth.users u
left join public.profiles p on p.id = u.id
order by u.created_at desc
limit 10;

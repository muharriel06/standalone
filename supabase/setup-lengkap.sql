-- ============================================================================
-- STANDALONE — SETUP LENGKAP SATU KALI JALAN
-- ============================================================================
-- Tempel seluruh isi file ini di Supabase SQL Editor, lalu Run.
-- Aman dijalankan berulang kali (semua memakai if not exists / on conflict).
--
-- Isi: tabel + RLS + GRANT + trigger profil + katalog kursus + kolom partner
--      + view study_partners + user demo + data partner + policy host/pesan.
--
-- Setelah ini, isi .env.local:
--   VITE_SUPABASE_URL=https://<project>.supabase.co
--   VITE_SUPABASE_ANON_KEY=<anon key>
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  handle        text unique not null,
  display_name  text not null,
  bio           text not null default '',
  gender        text check (gender in ('male', 'female')),
  learning_styles text[] not null default '{}',
  discord_id    text unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Kolom untuk fitur study partner (idempoten).
alter table public.profiles
  add column if not exists topics       text[] not null default '{}',
  add column if not exists location     text   not null default '',
  add column if not exists availability text   not null default '',
  add column if not exists distance_km  numeric(4,1);

create index if not exists profiles_topics_idx on public.profiles using gin (topics);

-- ---------------------------------------------------------------- courses
create table if not exists public.courses (
  id          text primary key,
  title       text not null,
  author      text not null,
  topic       text not null,
  icon        text not null,
  duration    text not null,
  rating      numeric(2,1) not null default 0,
  students    integer not null default 0
);

-- ---------------------------------------------------------------- classes
create table if not exists public.classes (
  id            uuid primary key default gen_random_uuid(),
  topic         text not null,
  host_id       uuid not null references public.profiles(id) on delete cascade,
  date          date not null,
  time          time not null,
  mode          text not null check (mode in ('Online', 'Offline')),
  channel       text,
  location      text,
  seats         integer not null check (seats between 2 and 50),
  note          text,
  cycle_started_at timestamptz,
  created_at    timestamptz not null default now(),
  constraint classes_online_needs_channel check (mode = 'Offline' or channel is not null),
  constraint classes_offline_needs_location check (mode = 'Online' or location is not null)
);

create index if not exists classes_date_idx on public.classes (date);
create index if not exists classes_host_idx on public.classes (host_id);

-- ------------------------------------------------------- class_members
create table if not exists public.class_members (
  class_id          uuid not null references public.classes(id) on delete cascade,
  user_id           uuid not null references public.profiles(id) on delete cascade,
  is_weekly_member  boolean not null default true,
  joined_at         timestamptz not null default now(),
  primary key (class_id, user_id)
);

-- ---------------------------------------------------------------- sessions
create table if not exists public.study_sessions (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  partner_id  uuid references public.profiles(id) on delete set null,
  topic       text not null,
  date        date not null,
  time        time not null,
  mode        text not null check (mode in ('Online', 'Offline')),
  location    text not null,
  created_at  timestamptz not null default now()
);

create index if not exists study_sessions_owner_idx on public.study_sessions (owner_id);

-- ---------------------------------------------------------------- reviews
create table if not exists public.class_reviews (
  class_id    uuid not null references public.classes(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  rating      integer not null check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz not null default now(),
  primary key (class_id, user_id)
);

-- ---------------------------------------------------------------- messages
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  sender_id   uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body        text not null check (length(body) between 1 and 4000),
  created_at  timestamptz not null default now()
);

create index if not exists messages_thread_idx on public.messages (sender_id, recipient_id, created_at desc);

-- ============================================================ RLS
alter table public.profiles       enable row level security;
alter table public.courses        enable row level security;
alter table public.classes        enable row level security;
alter table public.class_members  enable row level security;
alter table public.study_sessions enable row level security;
alter table public.class_reviews  enable row level security;
alter table public.messages       enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated using (true);

drop policy if exists profiles_write_own on public.profiles;
create policy profiles_write_own on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists courses_read on public.courses;
create policy courses_read on public.courses for select using (true);

drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes
  for select using (auth.role() = 'authenticated');

drop policy if exists classes_insert_host on public.classes;
create policy classes_insert_host on public.classes
  for insert with check (auth.uid() = host_id);

drop policy if exists classes_update_host on public.classes;
create policy classes_update_host on public.classes
  for update using (auth.uid() = host_id) with check (auth.uid() = host_id);

drop policy if exists classes_delete_host on public.classes;
create policy classes_delete_host on public.classes
  for delete using (auth.uid() = host_id);

drop policy if exists members_read on public.class_members;
create policy members_read on public.class_members
  for select using (auth.role() = 'authenticated');

drop policy if exists members_join_self on public.class_members;
create policy members_join_self on public.class_members
  for insert with check (auth.uid() = user_id);

drop policy if exists members_leave_self on public.class_members;
create policy members_leave_self on public.class_members
  for delete using (auth.uid() = user_id);

-- Host boleh mengelola anggota kelasnya sendiri.
drop policy if exists members_host_manage on public.class_members;
create policy members_host_manage on public.class_members
  for insert with check (
    exists (select 1 from public.classes c
            where c.id = class_members.class_id and c.host_id = auth.uid())
  );

drop policy if exists members_host_remove on public.class_members;
create policy members_host_remove on public.class_members
  for delete using (
    exists (select 1 from public.classes c
            where c.id = class_members.class_id and c.host_id = auth.uid())
  );

drop policy if exists sessions_read on public.study_sessions;
create policy sessions_read on public.study_sessions
  for select using (auth.uid() = owner_id or auth.uid() = partner_id);

drop policy if exists sessions_write_own on public.study_sessions;
create policy sessions_write_own on public.study_sessions
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists reviews_read on public.class_reviews;
create policy reviews_read on public.class_reviews for select using (true);

drop policy if exists reviews_write_own on public.class_reviews;
create policy reviews_write_own on public.class_reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages
  for select using (auth.uid() = sender_id or auth.uid() = recipient_id);

drop policy if exists messages_send on public.messages;
create policy messages_send on public.messages
  for insert with check (auth.uid() = sender_id);

drop policy if exists messages_delete_own on public.messages;
create policy messages_delete_own on public.messages
  for delete using (auth.uid() = sender_id);

-- ============================================================ GRANT
grant usage on schema public to anon, authenticated;

grant select on public.courses to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

grant select on public.classes to authenticated;
grant insert, update, delete on public.classes to authenticated;

grant select on public.class_members to authenticated;
grant insert, delete on public.class_members to authenticated;

grant select, insert, update, delete on public.study_sessions to authenticated;

grant select on public.class_reviews to anon, authenticated;
grant insert, update, delete on public.class_reviews to authenticated;

grant select, insert, delete on public.messages to authenticated;

-- ---------------------------------------------------- profil otomatis
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, handle, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'handle', 'user-' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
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

-- Backfill: user yang terdaftar sebelum trigger ada.
insert into public.profiles (id, handle, display_name)
select u.id,
       coalesce(u.raw_user_meta_data->>'handle', 'user-' || substr(u.id::text, 1, 8)),
       coalesce(u.raw_user_meta_data->>'display_name', split_part(u.email, '@', 1))
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

-- ============================================================ KATALOG
insert into public.courses (id, title, author, topic, icon, duration, rating, students)
values
  ('learn-figma',        'Learn Figma',         'Christopher Morgan',  'Figma',               'figma',     '6h 30min', 4.9, 5120),
  ('analog-photography', 'Analog photography',  'Gordon Norman',       'Photography',         'camera',    '3h 15min', 4.7, 1870),
  ('master-instagram',   'Master Instagram',    'Sophie Gill',         'Instagram Marketing', 'instagram', '7h 40min', 4.6, 3410),
  ('basics-of-drawing',  'Basics of drawing',   'Jean Tate',           'Drawing',             'pencil',    '1h 30min', 4.8, 2260),
  ('photoshop-essence',  'Photoshop - Essence', 'David Green',         'Photoshop',           'photoshop', '5h 35min', 4.7, 2980),
  ('spanish-b2',         'Spanish B2',          'Alejandro Velasquez', 'Spanish',             'spanish',   '8h 20min', 4.8, 2140)
on conflict (id) do nothing;

-- ============================================================ VIEW PARTNER
create or replace view public.study_partners as
select id, handle, display_name, bio, topics, location, availability, distance_km
from public.profiles
where cardinality(topics) > 0;

grant select on public.study_partners to anon, authenticated;

-- ============================================================ DATA DEMO
-- Akun demo TIDAK bisa login (tanpa password, email belum dikonfirmasi).
begin;

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('a1000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'maya.putri@demo.standalone',      null, null, '{"provider":"email","providers":["email"]}', '{"handle":"mayaputri","display_name":"Maya Putri"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rizky.aditya@demo.standalone',    null, null, '{"provider":"email","providers":["email"]}', '{"handle":"rizkyad","display_name":"Rizky Aditya"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'clara.wijaya@demo.standalone',    null, null, '{"provider":"email","providers":["email"]}', '{"handle":"claraw","display_name":"Clara Wijaya"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bagas.pratama@demo.standalone',   null, null, '{"provider":"email","providers":["email"]}', '{"handle":"bagasp","display_name":"Bagas Pratama"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'nadia.salsabila@demo.standalone', null, null, '{"provider":"email","providers":["email"]}', '{"handle":"nadias","display_name":"Nadia Salsabila"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kevin.tan@demo.standalone',       null, null, '{"provider":"email","providers":["email"]}', '{"handle":"kevintan","display_name":"Kevin Tan"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sinta.maharani@demo.standalone',  null, null, '{"provider":"email","providers":["email"]}', '{"handle":"sintam","display_name":"Sinta Maharani"}', now(), now()),
  ('a1000000-0000-4000-8000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dimas.saputra@demo.standalone',   null, null, '{"provider":"email","providers":["email"]}', '{"handle":"dimass","display_name":"Dimas Saputra"}', now(), now())
on conflict (id) do nothing;

-- Trigger handle_new_user sudah membuat baris profil; lengkapi dengan UPDATE.
update public.profiles set bio='Suka ngulik design system bareng.', gender='female',
  learning_styles='{structured,evening}', topics='{Figma,"UI Design",Drawing}',
  location='Jakarta Selatan', availability='Mon–Wed · 18.00–21.00', distance_km=2.4
where id='a1000000-0000-4000-8000-000000000001';

update public.profiles set bio='Fotografi jalanan, film dan digital.', gender='male',
  learning_styles='{casual,evening}', topics='{Photography,Photoshop,Lightroom}',
  location='Bandung', availability='Tue & Thu · 19.00–22.00', distance_km=3.1
where id='a1000000-0000-4000-8000-000000000002';

update public.profiles set bio='Content strategy dan branding.', gender='female',
  learning_styles='{discussion,morning}', topics='{Instagram Marketing,"Content Strategy",Figma}',
  location='Jakarta Selatan', availability='Weekend · 09.00–12.00', distance_km=1.8
where id='a1000000-0000-4000-8000-000000000003';

update public.profiles set bio='Belajar bahasa tiap minggu, konsisten.', gender='male',
  learning_styles='{structured,morning}', topics='{Spanish,English,Drawing}',
  location='Yogyakarta', availability='Wed & Fri · 17.00–20.00', distance_km=4.2
where id='a1000000-0000-4000-8000-000000000004';

update public.profiles set bio='Speaking circle dan fotografi.', gender='female',
  learning_styles='{discussion,evening}', topics='{Spanish,Photography}',
  location='Surabaya', availability='Daily · 20.00–22.00', distance_km=5.5
where id='a1000000-0000-4000-8000-000000000005';

update public.profiles set bio='Photoshop, drawing, dan Figma.', gender='male',
  learning_styles='{casual,"deep-focus"}', topics='{Photoshop,Drawing,Figma}',
  location='Jakarta Pusat', availability='Mon & Thu · 18.30–21.30', distance_km=6.3
where id='a1000000-0000-4000-8000-000000000006';

update public.profiles set bio='Ilustrasi dan konten visual.', gender='female',
  learning_styles='{casual,morning}', topics='{Drawing,"Instagram Marketing"}',
  location='Bandung', availability='Tue & Sat · 10.00–13.00', distance_km=2.9
where id='a1000000-0000-4000-8000-000000000007';

update public.profiles set bio='Figma, foto, dan retouch.', gender='male',
  learning_styles='{structured,"deep-focus"}', topics='{Figma,Photoshop,Photography}',
  location='Jakarta Selatan', availability='Thu–Sat · 19.00–22.00', distance_km=1.2
where id='a1000000-0000-4000-8000-000000000008';

commit;

-- ============================================================ VERIFIKASI
select 'tabel' as bagian, count(*)::text as hasil
from information_schema.tables where table_schema='public' and table_type='BASE TABLE'
union all
select 'courses', count(*)::text from public.courses
union all
select 'study_partners', count(*)::text from public.study_partners;

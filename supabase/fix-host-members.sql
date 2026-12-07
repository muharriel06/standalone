-- Patch 5: host boleh mengelola anggota kelasnya.
--
-- Kenapa: tanpa ini, host tidak bisa menambahkan peserta ke kelas yang ia buat.
-- Policy lama `members_join_self` hanya mengizinkan user mendaftarkan DIRINYA
-- sendiri (auth.uid() = user_id), sehingga INSERT oleh host untuk orang lain
-- ditolak 403.
--
-- Aman dijalankan berulang kali.

drop policy if exists members_host_manage on public.class_members;
create policy members_host_manage on public.class_members
  for insert with check (
    exists (
      select 1 from public.classes c
      where c.id = class_members.class_id
        and c.host_id = auth.uid()
    )
  );

drop policy if exists members_host_remove on public.class_members;
create policy members_host_remove on public.class_members
  for delete using (
    exists (
      select 1 from public.classes c
      where c.id = class_members.class_id
        and c.host_id = auth.uid()
    )
  );

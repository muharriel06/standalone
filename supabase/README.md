# Supabase — Standalone

Folder ini berisi skema database produksi. Semua data aplikasi berasal dari sini —
frontend tidak lagi memakai data seed maupun localStorage.

## Isi

| File | Fungsi |
| --- | --- |
| `setup-produksi.sql` | **Setup produksi satu kali jalan**: tabel + RLS + GRANT + trigger + view partner, tanpa data demo |
| `schema.sql` | Sama dengan di atas, tanpa GRANT tambahan (rujukan skema) |
| `fix-*.sql` | Patch untuk project yang sudah menjalankan versi schema lama |
| `rls-check.sql` | Verifikasi policy (rollback otomatis) |
| `demo/` | **Hanya untuk uji lokal.** Berisi data demo: `setup-lengkap.sql`, `seed.sql`, `partners*.sql`. Jangan dijalankan di project produksi. |

## Cara menjalankan

### Opsi A — produksi (dipakai untuk deploy)

1. Buat project di https://supabase.com (Free plan cukup).
2. Buka **SQL Editor**, tempel isi `setup-produksi.sql`, klik Run.
3. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (web) /
   `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY` (mobile).
4. Database kosong itu normal: UI menampilkan empty state sampai ada user yang
   mendaftar dan membuka kelas.

### Opsi B — uji lokal dengan data demo

1. Jalankan `demo/setup-lengkap.sql` (tabel + data demo).
2. **Hanya untuk project terpisah**, jangan dicampur dengan project produksi.

### Opsi C — mengisi katalog kursus

Tabel `courses` sengaja kosong setelah setup. Isi lewat Table Editor atau SQL:

```sql
insert into public.courses (id, title, author, topic, icon, duration, rating, students)
values ('learn-figma', 'Learn Figma', 'Christopher Morgan', 'Figma', 'figma', '6h 30min', 4.9, 0);
```

`icon` menerima salah satu: `figma`, `camera`, `instagram`, `pencil`, `photoshop`, `spanish`.

### Opsi D — lewat CLI

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

## Desain skema

Identitas memakai `auth.uid()` (uuid), bukan nama. Kolom `display_name` hanya label.

| Tabel / view | Kunci | Catatan |
| --- | --- | --- |
| `profiles` | `id` = `auth.users.id` | Dibuat otomatis lewat trigger `handle_new_user` (handle, display_name, gender); sumber view partner |
| `classes` | `id` uuid | Host → `profiles.id`; hanya user login |
| `class_members` | (`class_id`, `user_id`) | `is_weekly_member` menggantikan array `weeklyMembers`; join memakai INSERT |
| `study_sessions` | `id` uuid | Hanya pemilik dan pasangan; UI memakai ini |
| `class_reviews` | (`class_id`, `user_id`) | Satu review per user per kelas; dibaca anon |
| `messages` | `id` uuid | Hanya pengirim dan penerima; UI chat memakai ini |
| `courses` | `id` text | Katalog kursus; dibaca anon, diisi manual/admin |
| `study_partners` | view | Turunan `profiles` dengan `topics` terisi; dibaca user login |

**Pemetaan ke UI:** `src/lib/class-service.ts` dan
`mobile/src/lib/services/class-service.ts` mengubah baris database menjadi
`CommunityClass`. `hostId`, `participants`, `weeklyMembers`, dan `reviews[].userId`
berisi slug handle (`muhe`, `mayaputri`), bukan uuid, supaya komponen lama tidak
perlu diubah. Arah sebaliknya memakai `auth.uid()` saat menulis.

`study_partners` memakai `security_invoker = true`, jadi RLS `profiles` berlaku:
anon tidak bisa membaca profil. Partner yang sedang login tidak menampilkan
dirinya sendiri (difilter di `partner-service.ts`).

## Row Level Security

RLS aktif di semua tabel. Ringkasnya:

- `profiles`: dibaca semua user login, hanya pemilik yang bisa ubah.
- `classes`: dibaca semua user login, hanya host yang bisa buat/ubah/hapus.
- `class_members`: user mendaftarkan/mengeluarkan dirinya sendiri; host boleh
  menambah/menghapus anggota kelasnya (`fix-host-members.sql`).
- `study_sessions`: hanya pemilik dan pasangan; hapus hanya pemilik.
- `class_reviews`: dibaca semua, ditulis hanya milik sendiri.
- `messages`: hanya pengirim dan penerima; pengirim boleh menghapus pesannya.

## Peringatan

- **Jangan pakai service role key di frontend.** Key itu melewati RLS.
- `schema.sql` dan `setup-produksi.sql` aman dijalankan berulang.
- Project Free di-pause setelah 7 hari tanpa aktivitas. Buka dashboard untuk
  membangunkan; data tetap ada.
- Batas Free: database 500 MB, 50.000 user auth, storage 1 GB, egress 5 GB/bulan.

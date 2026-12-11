# Supabase — Standalone

Folder ini berisi skema database yang dipakai untuk menggantikan data localStorage.
Frontend (web + mobile) sudah memakai kontrak di sini; backend cukup menghapus data
seed dan mengisi data asli.

## Isi

| File | Fungsi |
| --- | --- |
| `setup-lengkap.sql` | **Setup satu kali jalan**: tabel + RLS + GRANT + trigger + kolom/view partner + data demo |
| `schema.sql` | Tabel, indeks, RLS, trigger profil, kolom/view partner (tanpa data demo) |
| `partners.sql` | Kolom partner di `profiles` + view `study_partners` (patch project lama) |
| `seed.sql` | Tidak ada seed database; katalog kursus statis di frontend |
| `partners-seed-fixed.sql` | Profil partner demo (butuh user demo dari `setup-lengkap.sql`) |
| `fix-*.sql` | Patch untuk project yang sudah menjalankan versi schema lama |
| `rls-check.sql` | Verifikasi policy (rollback otomatis) |

## Cara menjalankan

### Opsi A — project baru dengan data demo (paling cepat)

1. Buat project di https://supabase.com (Free plan cukup).
2. Buka **SQL Editor**, tempel isi `setup-lengkap.sql`, klik Run.
3. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (web) /
   `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY` (mobile).

### Opsi B — production tanpa data demo

1. Jalankan `schema.sql`.
2. **Jangan** jalankan bagian "DATA DEMO" di `setup-lengkap.sql` atau
   `partners-seed-fixed.sql`.
3. Katalog kursus tidak perlu di-seed: datanya statis di frontend
   (`src/data/study-seed.ts`). Bila project lama sudah punya tabel `courses`,
   tabel itu boleh dihapus manual.

### Opsi C — lewat CLI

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
- `schema.sql`, `partners.sql`, dan `setup-lengkap.sql` aman dijalankan berulang.
- Project Free di-pause setelah 7 hari tanpa aktivitas. Buka dashboard untuk
  membangunkan; data tetap ada.
- Batas Free: database 500 MB, 50.000 user auth, storage 1 GB, egress 5 GB/bulan.

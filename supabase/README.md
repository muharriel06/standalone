# Supabase — Standalone

Folder ini berisi skema database yang dipakai untuk menggantikan data localStorage.

## Isi

| File | Fungsi |
| --- | --- |
| `schema.sql` | Tabel, indeks, Row Level Security, trigger profil otomatis |
| `seed.sql` | Katalog kursus awal (6 baris) |

## Cara menjalankan

### Opsi A — lewat dashboard (paling cepat)

1. Buat project di https://supabase.com (Free plan cukup).
2. Buka **SQL Editor**, tempel isi `schema.sql`, klik Run.
3. Tempel isi `seed.sql`, klik Run.

### Opsi B — lewat CLI

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

## Desain skema

Identitas memakai `auth.uid()` (uuid), bukan nama. Kolom `display_name` hanya label.

| Tabel | Kunci | Catatan |
| --- | --- | --- |
| `profiles` | `id` = `auth.users.id` | Dibuat otomatis lewat trigger `handle_new_user` |
| `courses` | `id` text | Katalog, dibaca anon maupun user login |
| `classes` | `id` uuid | Host → `profiles.id`; hanya user login |
| `class_members` | (`class_id`, `user_id`) | `is_weekly_member` menggantikan array `weeklyMembers`; hanya user login |
| `study_sessions` | `id` uuid | Hanya pemilik dan pasangan (belum dipakai UI) |
| `class_reviews` | (`class_id`, `user_id`) | Satu review per user per kelas; dibaca anon |
| `messages` | `id` uuid | Hanya pengirim dan penerima (belum dipakai UI) |

**Pemetaan ke UI:** `src/lib/class-service.ts` mengubah baris database menjadi
`CommunityClass`. `hostId`, `participants`, `weeklyMembers`, dan `reviews[].userId`
berisi slug handle (`muhe`, `mayaputri`), bukan uuid, supaya komponen lama tidak
perlu diubah. Arah sebaliknya memakai `auth.uid()` saat menulis.

## Row Level Security

RLS aktif di semua tabel. Ringkasnya:

- `profiles`: dibaca semua user login, hanya pemilik yang bisa ubah.
- `classes`: dibaca semua, hanya host yang bisa buat/ubah/hapus.
- `class_members`: user hanya bisa mendaftarkan dan mengeluarkan dirinya sendiri.
- `study_sessions`: hanya pemilik dan pasangan.
- `class_reviews`: dibaca semua, ditulis hanya milik sendiri.
- `messages`: hanya pengirim dan penerima.

Yang belum ada dan perlu diputuskan nanti: siapa boleh menutup kelas, dan apakah host boleh mengeluarkan peserta lain. Sekarang belum ada policy-nya, jadi keduanya tidak diizinkan.

## Peringatan

- **Jangan pakai service role key di frontend.** Key itu melewati RLS.
- Project Free di-pause setelah 7 hari tanpa aktivitas. Buka dashboard untuk membangunkan; data tetap ada.
- Batas Free: database 500 MB, 50.000 user auth, storage 1 GB, egress 5 GB/bulan.

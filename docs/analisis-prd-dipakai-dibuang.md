# Analisis PRD: Dipakai vs Dibuang

**Tanggal:** 2026-12-07
**PRD acuan:** `PRD-Standalone.md` v3.1
**Branch:** `naufal/web-dashboard`
**Tujuan:** memilah isi PRD menjadi tiga golongan — dipakai (dan sudah jalan), dipakai tapi belum jalan, dan dibuang — sebagai bahan rapat dengan pemilik produk.

> Dokumen ini hasil audit read-only terhadap kode di branch ini. Setiap klaim
> disertai bukti file/baris atau hasil uji langsung. Bukan usulan desain baru.

---

## 1. Ringkasan

| Golongan | Jumlah butir | Arti |
| --- | --- | --- |
| **Dipakai & sudah jalan** | 24 | Ada di PRD, ada di kode, sudah diuji |
| **Dipakai tapi belum jalan** | 9 | Ada di PRD, sebagian/seluruhnya belum ada di kode |
| **Dibuang** | 6 | Ada di PRD atau kode, tapi tidak dipakai lagi |
| **Perlu keputusan** | 4 | Bergantung arah produk, bukan teknis |

---

## 2. DIPAKAI & SUDAH JALAN

| # | Fitur (PRD) | Bukti |
| --- | --- | --- |
| 1 | Landing parallax + lima fondasi (5.1) | `src/components/standalone-site.tsx`, `parallax-scrolling.tsx` |
| 2 | Auth email+password (5.2) | `auth-service.ts`; uji: password salah → HTTP 400, benar → token |
| 3 | Profil otomatis saat signup (5.2) | trigger `handle_new_user` + backfill `fix-profiles.sql` |
| 4 | Quick demo tanpa akun (5.2) | `login.tsx` `handleQuickDemo`, label berubah saat Supabase aktif |
| 5 | Dashboard greeting + tanggal (5.3) | `DashboardView` |
| 6 | Hero carousel 5 detik (5.3) | `DashboardView` auto-rotate, ada pause |
| 7 | AI co-pilot di hero (5.3) | `suggestDashboardAction` — dipakai 1 file |
| 8 | Statistik + chart jam belajar (5.3) | `LineChart`, `WEEKLY_HOURS`, `MONTHLY_HOURS` |
| 9 | Pencarian kelas per topik/host/lokasi (5.4, 5.5) | `PartnersView`, `CoursesView` |
| 10 | AI matchmaking: `rankClasses` (5.4) | dipakai di `PartnersView` dengan `learningStyles` |
| 11 | AI: `recommendClasses`, `nextReminder`, `suggestTopics` (5.4) | masing-masing dipakai 1 file |
| 12 | AI: `suggestClassDraft` (5.10) | tombol Suggest di `OpenClassModal` |
| 13 | Detail kelas + join + decline (5.8) | `ClassDetailModal`; uji: decline menghapus baris `class_members` |
| 14 | Buka kelas topik bebas (5.8) | `OpenClassModal`; uji: tersimpan di Postgres |
| 15 | Review & rating kelas (5.8) | `ReviewClassModal`; uji: tersimpan, rata-rata tampil |
| 16 | Restart minggu (5.8) | `restartWeek` di `class-service.ts` |
| 17 | Weekly membership (5.8) | kolom `is_weekly_member` di `class_members` |
| 18 | Cutoff 24 jam & durasi 2 jam (6) | `classJoinState`, `classIsCompleted` |
| 19 | Inbox hanya dari kelas yang diikuti (5.7) | `MessagesView` memfilter `participants` |
| 20 | Settings profil + gaya belajar (5.9) | `SettingsView`; tersimpan di `profiles.learning_styles` |
| 21 | Avatar berbeda per pengguna (5.9) | `avatar-illustration.tsx` + `public/avatars/` |
| 22 | Voice gate Discord (permintaan pemilik, bukan PRD) | uji: `@everyone=DENY`, role ALLOW; join→role ON, leave→role OFF |
| 23 | Data kelas di server (2.9) | `classes`, `class_members`, `class_reviews` |
| 24 | RLS + GRANT (2.9) | uji: anon baca `classes` → 401, login → 200; katalog publik 6 baris |

---

## 3. DIPAKAI TAPI BELUM JALAN

| # | Fitur (PRD) | Kondisi sekarang | Perlu apa |
| --- | --- | --- | --- |
| 1 | **Study partners** sebagai entitas tersendiri (5.4) | Masih seed di `study-seed.ts`; belum ada tabel `partners` | tabel + RLS + layanan |
| 2 | **Schedule/Planner** tersimpan (5.6) | Masih `localStorage` (`study_sessions_v1`); tabel `study_sessions` sudah ada tapi belum dipakai UI | sambungkan ke layanan |
| 3 | **Messages** terkirim (5.7) | Thread demo di memori; tabel `messages` sudah ada, belum dipakai | layanan + UI kirim |
| 4 | **OAuth Discord** (permintaan pemilik) | Belum ada. `discord_id` baru diisi manual | alur penautan akun |
| 5 | **Pencabutan role otomatis saat kelas berakhir** | Role dicabut saat `leave` dipanggil atau jendela 120 menit habis; tidak ada penjadwal | cron/interval di backend |
| 6 | **Deep link ke channel** | Setelah role diberikan, Discord dibuka ke halaman invite; user memilih channel sendiri | `discord://-/channels/<guild>/<channel>` |
| 7 | **Mobile tersambung Supabase** | `mobile/` masih AsyncStorage + seed | samakan dengan web |
| 8 | **Admin & moderasi** (3) | Belum ada, PRD menandai "future" | putuskan perlu/tidak |
| 9 | **Pembayaran/premium** (2) | Di luar MVP | putuskan perlu/tidak untuk UAS |

---

## 4. DIBUANG

| # | Item | Alasan |
| --- | --- | --- |
| 1 | Tipe & seed journaling (`src/types/standalone.ts`, isi legacy `standalone-seed.ts`) | Sisa pivot 2.0; hanya `FIVE_FOUNDATIONS` yang dipakai. Sudah dihapus di 2.6, jangan dihidupkan lagi |
| 2 | Alur "accept partner" (`ACCEPTED_KEY`, `acceptedIds`) | Tidak punya UI aktif (2.6) |
| 3 | `PartnerCard`, `PartnerDetailModal`, `CoursePartnersModal`, `topicMatches`, `partnerRoomMembers` | Tidak dirender, duplikasi kartu kelas (2.6) |
| 4 | `LEARNING_STATS`, `parseSearchIntent`, `StudyPartner.bio` | Tidak dikonsumsi UI (2.6) |
| 5 | `components.json` (scaffold shadcn) | Tidak ada komponen shadcn (2.6) |
| 6 | Kunci `localStorage` `study_classes_v1` | Digantikan tabel `classes`; hanya dipakai saat mode demo tanpa Supabase |

**Catatan:** nomor 6 berbeda dari yang lain — kode masih dipakai sebagai fallback demo,
jadi jangan dihapus sebelum ada keputusan apakah mode demo dipertahankan.

---

## 5. PERLU KEPUTUSAN (bukan teknis)

1. **Mode demo tanpa Supabase** — dipertahankan atau dibuang? Sekarang jadi fallback yang
   membuat `study_classes_v1` tetap hidup. Untuk UAS, demo tanpa internet berguna.
2. **AI LLM** — PRD 2.3 menyempitkan AI ke rule-based. Tetap begitu, atau naik ke LLM
   lewat proxy? Menambah biaya dan kunci API.
3. **Mobile** — dilanjutkan menyusul atau dibekukan? Sekarang menduplikasi 5.487 baris
   logika tanpa backend.
4. **Pembayaran/premium** — masuk lingkup UAS atau tidak?

---

## 6. Yang harus diperbaiki di PRD

| Lokasi PRD | Masalah | Usul |
| --- | --- | --- |
| §5.2 kalimat "Belum ada verifikasi server" | Sudah tidak benar sejak 2.9 | hapus/revisi |
| §5.4 "Partner tanpa voice diarahkan ke Discord" | Belum ada di kode | tandai belum |
| §5.6–5.7 klaim data | Masih lokal, perlu ditandai | tambah catatan |
| §7 "Kunci data" | Masih mencantumkan `study_classes_v1` sebagai sumber utama | pindahkan ke catatan mode demo |
| §11 "Kriteria selesai MVP" | Belum memasukkan voice gate | tambah butir |

---

## 7. Pembaruan 2026-12-07 (setelah 3.3)

| Butir | Status sebelumnya | Sekarang |
| --- | --- | --- |
| Celah "keluar lalu rejoin" | belum | **selesai** — `GuildVoiceStates` + cabut role saat keluar voice |
| Role tertinggal saat jendela habis | belum | **selesai** — sweeper 30 detik |
| OAuth Discord | belum | **kode siap**, menunggu dashboard Supabase (Allow manual linking + provider) |
| Penautan Discord manual | hanya SQL | **selesai** — UI di Settings + validasi |

Sisa: partners ke DB, Schedule & Messages ke DB, deep link channel, mobile.

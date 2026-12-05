# AGENTS.md

Panduan untuk agent yang bekerja di repo ini.

## PRD living document (WAJIB)

`PRD-Standalone.md` adalah acuan arah produk dan harus **selalu** selaras dengan implementasi.
Setiap kali ada perubahan pada:

- arah/tujuan produk,
- ruang lingkup atau fitur inti,
- aturan bisnis (cutoff, durasi, membership, review, dsb.),
- alur utama pengguna,
- stack/arsitektur,

langsung **perbarui `PRD-Standalone.md` pada sesi yang sama** sebelum menyelesaikan tugas.
Tambahkan entri di bagian **Changelog** untuk perubahan arah yang signifikan
(bump versi + tanggal).

## Build & verifikasi

- Build: `npm run build` (`tsc --noEmit && vite build`) — harus hijau.
- Lint: `npm run lint` (sama dengan `tsc --noEmit`).
- Tidak ada test runner. Verifikasi visual manual di `npm run dev`/`preview` bila perlu.

## Konvensi repo

- Stack: Vite 6 + React 19 + TypeScript + Tailwind v4; routing di `src/App.tsx`.
- UI dashboard terpusat di `src/components/study-dashboard.tsx`.
- Data seed & tipe di `src/data` dan `src/lib/auth-session.ts`.
- Persistensi memakai localStorage (belum ada backend).
- Ikuti gaya kode sekitar; **jangan menambah komentar** kecuali diminta.
- `rg` tidak terpasang di Windows; gunakan tool grep atau `Select-String`.
- Jangan commit/push kecuali diminta eksplisit.

# Standalone Server

Backend minimal untuk:
1. Menjadi API sesi voice (siapa boleh masuk channel mana, sampai kapan).
2. Menjalankan bot Discord yang membuka/menutup akses voice.

## Model akses yang dipakai

- Voice channel terkunci default. `@everyone` tidak punya izin Connect.
- Satu-satunya pintu masuk adalah web: user klik **Join voice** -> `POST /api/voice/join` -> bot memberi role sementara -> user masuk voice.
- Sesi selesai: `POST /api/voice/leave` -> role dicabut.
- Kalau role masih dipegang (sesi belum selesai), user boleh rejoin langsung dari Discord tanpa lewat web.
- `voiceStateUpdate` mengeluarkan siapa pun yang masuk voice tanpa role atau tanpa jendela akses aktif.

## Setup Discord (wajib, dilakukan sekali)

1. Buka https://discord.com/developers/applications -> **New Application** -> kasih nama.
2. Tab **Bot** -> **Reset Token** -> salin token. Simpan hanya di `server/.env`.
3. Di tab **Bot**, aktifkan **Server Members Intent** (dibutuhkan untuk kelola role member).
4. Tab **OAuth2 -> URL Generator**: scope `bot`, permission minimal:
   - Manage Roles
   - Move Members
   - View Channels
   Buka URL yang dihasilkan, pilih server, authorize.
5. Di server Discord, buat role bernama `Standalone Voice`:
   - Beri permission **Connect** di voice channel yang relevan, atau buka channel terbatas untuk role ini.
   - Pastikan posisi role ini **di atas** role member biasa (bot tidak bisa memberi role di atas role bot-nya sendiri).
6. Pastikan `@everyone` **tidak** punya izin Connect ke voice channel (kunci default).
7. Aktifkan Developer Mode di Discord (Settings -> Advanced), lalu klik kanan server dan setiap voice channel -> Copy ID.

## Konfigurasi

```bash
cd server
cp .env.example .env
# isi DISCORD_TOKEN, DISCORD_GUILD_ID, DISCORD_TEMP_ROLE_ID
# isi DISCORD_CHANNELS dengan isi discord-channels.example.json yang ID-nya sudah diganti
npm install
npm run dev
```

Cek: `curl http://localhost:8787/api/health`

## Endpoint

| Method | Path | Body | Fungsi |
| --- | --- | --- | --- |
| GET | `/api/health` | - | Status server + bot + daftar channel |
| POST | `/api/voice/join` | `{ discordUserId, channelLabel }` | Beri role sementara + buka jendela akses |
| POST | `/api/voice/leave` | `{ discordUserId, channelLabel }` | Cabut role + tutup jendela akses |
| GET | `/api/voice/active` | - | Daftar akses yang masih aktif |
| GET | `/api/voice/status/:discordUserId` | - | Sisa waktu + status `connected` untuk satu user |

## Siklus hidup akses voice

Role `Standalone Voice` diberikan saat `/api/voice/join`, lalu dicabut pada tiga kondisi:

1. **User keluar dari voice.** Bot berlangganan `GuildVoiceStates`; `voiceStateUpdate`
   menutup jendela akses dan mencabut role, sehingga untuk masuk lagi harus lewat web.
   Ini menutup celah "keluar lalu rejoin langsung dari Discord".
2. **`/api/voice/leave`** dipanggil web (sesi selesai).
3. **Jendela habis.** `sweeper.js` berjalan tiap 30 detik dan mencabut role untuk
   jendela yang kedaluwarsa, tanpa menunggu user memanggil `/leave`.

`@everyone` wajib ditolak Connect di setiap channel voice, dan role
`Standalone Voice` wajib diberi Connect di channel yang sama.

## Catatan keamanan

- Token bot **hanya** di backend. Jangan pernah kirim ke frontend.
- Endpoint `/api/voice/join` saat ini belum memverifikasi identitas pemanggil. Sebelum produksi, wajib ditambah autentikasi (JWT dari Supabase atau verifikasi OAuth Discord) agar tidak ada orang yang bisa membuka akses untuk dirinya sendiri.
- Jendela akses disimpan in-memory. Restart backend = semua akses hilang (role Discord tetap terpasang sampai dicabut manual).

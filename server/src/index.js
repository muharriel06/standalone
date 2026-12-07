import './env.js';
import express from 'express';
import { config, channelIdFor, discordReady } from './config.js';
import {
  grantVoiceAccess,
  isReady,
  revokeVoiceAccess,
  startBot,
  status as discordStatus,
} from './discord.js';
import { listActive, openAccess, revokeAccess, isConnected } from './session.js';
import { startSweeper } from './sweeper.js';

const app = express();
app.use(express.json({ limit: '64kb' }));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && config.allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    discord: discordStatus(),
    channels: Object.keys(config.discord.channels),
    // Dipakai frontend untuk deep link ke channel, tanpa menggandakan konfigurasi.
    guildId: config.discord.guildId || null,
    channelIds: config.discord.channels,
  });
});

// Dipanggil web saat user klik "Join voice".
// Body: { discordUserId, channelLabel }
app.post('/api/voice/join', async (req, res) => {
  const { discordUserId, channelLabel } = req.body ?? {};

  if (!discordUserId || !channelLabel) {
    res.status(400).json({ error: 'discordUserId dan channelLabel wajib diisi' });
    return;
  }

  if (!channelIdFor(channelLabel)) {
    res.status(404).json({ error: `channel "${channelLabel}" belum dipetakan ke voice Discord` });
    return;
  }

  if (!isReady()) {
    res.status(503).json({
      error: 'Bot Discord belum siap',
      detail: discordStatus().reason,
      hint: 'Isi server/.env lalu jalankan ulang backend',
    });
    return;
  }

  try {
    const granted = await grantVoiceAccess(discordUserId, channelLabel);
    const window = openAccess(discordUserId, channelLabel);
    res.json({
      ok: true,
      channelLabel,
      member: granted.memberTag,
      expiresAt: new Date(window.expiresAt).toISOString(),
      inviteUrl: null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dipanggil saat sesi selesai / host menutup kelas.
app.post('/api/voice/leave', async (req, res) => {
  const { discordUserId, channelLabel } = req.body ?? {};
  if (!discordUserId || !channelLabel) {
    res.status(400).json({ error: 'discordUserId dan channelLabel wajib diisi' });
    return;
  }

  const existed = revokeAccess(discordUserId, channelLabel);
  if (!isReady()) {
    res.json({ ok: true, revoked: false, note: 'jendela akses lokal dicabut; bot belum aktif' });
    return;
  }

  try {
    const result = await revokeVoiceAccess(discordUserId, channelLabel);
    res.json({ ok: true, revoked: result.revoked ?? existed, reason: result.reason ?? null });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/voice/active', (req, res) => {
  res.json({ active: listActive() });
});

// Status satu user: dipakai UI untuk memutuskan menampilkan tombol Join voice
// atau status "sedang di voice".
app.get('/api/voice/status/:discordUserId', (req, res) => {
  const { discordUserId } = req.params;
  const mine = listActive().filter((entry) => entry.discordUserId === discordUserId);
  res.json({
    access: mine.map((entry) => ({
      channelLabel: entry.channelLabel,
      expiresAt: new Date(entry.expiresAt).toISOString(),
      remainingMs: entry.remainingMs,
      connected: isConnected(entry.discordUserId, entry.channelLabel),
    })),
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'endpoint tidak ada' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`[api] Standalone server di http://localhost:${config.port}`);
  if (!discordReady()) {
    console.log('[api] Discord dinonaktifkan: isi DISCORD_TOKEN, DISCORD_GUILD_ID, DISCORD_TEMP_ROLE_ID di server/.env');
    return;
  }
  startBot().catch((error) => {
    console.error('[api] gagal menjalankan bot:', error.message);
  });
  startSweeper();
});

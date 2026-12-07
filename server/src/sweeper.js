// Penjadwal: mencabut akses voice yang jendelanya sudah habis.
//
// Kenapa perlu: tanpa ini, user yang membuka akses lewat web tetapi tidak
// pernah memanggil /api/voice/leave akan memegang role selamanya (sampai
// backend di-restart). Bot akan terus mengizinkannya masuk voice.

import { revokeVoiceAccess, isReady } from './discord.js';
import { listActive, takeExpired } from './session.js';

const SWEEP_INTERVAL_MS = 30_000;

let timer = null;

async function sweep() {
  if (!isReady()) return;

  const expired = takeExpired();
  for (const entry of expired) {
    // Jangan cabut kalau user masih punya jendela aktif untuk channel lain.
    const stillActive = listActive().some((other) => other.discordUserId === entry.discordUserId);
    if (stillActive) continue;

    try {
      await revokeVoiceAccess(entry.discordUserId, entry.channelLabel);
      console.log(
        `[sweeper] jendela ${entry.channelLabel} untuk ${entry.discordUserId} habis; akses dicabut`
      );
    } catch (error) {
      console.error(`[sweeper] gagal mencabut ${entry.discordUserId}:`, error.message);
    }
  }
}

export function startSweeper() {
  if (timer) return;
  timer = setInterval(() => {
    sweep().catch((error) => console.error('[sweeper] error:', error.message));
  }, SWEEP_INTERVAL_MS);
  // Jangan menahan proses hidup hanya karena penjadwal.
  timer.unref?.();
  console.log(`[sweeper] berjalan setiap ${SWEEP_INTERVAL_MS / 1000} detik`);
}

export function stopSweeper() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}

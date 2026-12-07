// Membersihkan data uji (sesi, pesan, kelas uji).
import fs from 'node:fs';

const env = Object.fromEntries(
  fs
    .readFileSync('.env.local', 'utf8')
    .split('\n')
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const B = env.VITE_SUPABASE_URL;
const H = { apikey: env.VITE_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };

const tok = await (
  await fetch(`${B}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: H,
    body: JSON.stringify({ email: 'naufal.test.01@gmail.com', password: 'Standalone#2026' }),
  })
).json();
const A = { ...H, Authorization: `Bearer ${tok.access_token}` };

const me = (await (await fetch(`${B}/auth/v1/user`, { headers: A })).json()).id;

const messages = await (
  await fetch(`${B}/rest/v1/messages?select=id,body,sender_id&limit=100`, { headers: A })
).json();

let removed = 0;
for (const m of messages) {
  if (m.sender_id !== me) continue;
  const res = await fetch(`${B}/rest/v1/messages?id=eq.${m.id}`, { method: 'DELETE', headers: A });
  if (res.ok) removed += 1;
  console.log('hapus pesan', JSON.stringify(m.body), '->', res.status);
}

const s = await fetch(`${B}/rest/v1/study_sessions?owner_id=eq.${me}`, { method: 'DELETE', headers: A });
console.log('hapus sesi ->', s.status);

const c = await fetch(`${B}/rest/v1/classes?host_id=eq.${me}`, { method: 'DELETE', headers: A });
console.log('hapus kelas uji ->', c.status);

console.log('total pesan dihapus:', removed);

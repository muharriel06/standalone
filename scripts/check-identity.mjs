// Cek status identitas OAuth pada profil uji.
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
const user = await (await fetch(`${B}/auth/v1/user`, { headers: A })).json();

console.log('email:', user.email);
console.log(
  'identities:',
  JSON.stringify(
    (user.identities ?? []).map((i) => ({
      provider: i.provider,
      provider_id: i.identity_data?.provider_id,
      identity_id: i.identity_id,
    }))
  )
);

const profile = await (
  await fetch(`${B}/rest/v1/profiles?select=handle,discord_id&id=eq.${user.id}`, { headers: A })
).json();
console.log('profil:', JSON.stringify(profile[0]));

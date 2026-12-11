// Sesi belajar dan pesan, dari Supabase.
//
// Kedua tabel memakai uuid (auth.uid()), sedangkan UI memakai slug handle.
// Konversi dilakukan di sini supaya komponen lama tidak perlu diubah.

import { getSupabase } from '@/lib/supabase';
import type { StudySession } from '@/data/study-seed';

async function currentUserId(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

// Peta handle -> uuid, dibutuhkan untuk mengisi partner_id / recipient_id.
export async function profileIdByHandle(handle: string): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const clean = handle.replace(/^@/, '');
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('handle', clean)
    .maybeSingle();
  if (error || !data) return null;
  return (data as { id: string }).id;
}

type SessionRow = {
  id: string;
  topic: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  location: string;
  partner_id: string | null;
  profiles: { handle: string; display_name: string } | null;
};

const SESSION_SELECT =
  'id, topic, date, time, mode, location, partner_id, profiles!study_sessions_partner_id_fkey ( handle, display_name )';

function rowToSession(row: SessionRow): StudySession {
  return {
    id: row.id,
    topic: row.topic,
    partnerId: row.profiles?.handle ?? '',
    partnerName: row.profiles?.display_name ?? 'Partner',
    date: row.date,
    time: row.time.slice(0, 5),
    mode: row.mode,
    location: row.location,
  };
}

export async function fetchSessions(): Promise<{
  ok: boolean;
  sessions: StudySession[];
  message?: string;
}> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, sessions: [], message: 'Supabase belum dikonfigurasi' };

  const { data, error } = await supabase
    .from('study_sessions')
    .select(SESSION_SELECT)
    .order('date', { ascending: true })
    .order('time', { ascending: true });

  if (error) return { ok: false, sessions: [], message: error.message };
  return { ok: true, sessions: (data as unknown as SessionRow[]).map(rowToSession) };
}

export async function createSession(input: {
  topic: string;
  partnerHandle: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  location: string;
}): Promise<{ ok: boolean; message?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: 'Supabase belum dikonfigurasi' };

  const ownerId = await currentUserId();
  if (!ownerId) return { ok: false, message: 'Sesi berakhir, silakan masuk ulang' };

  const partnerId = input.partnerHandle ? await profileIdByHandle(input.partnerHandle) : null;

  const { error } = await supabase.from('study_sessions').insert({
    owner_id: ownerId,
    partner_id: partnerId,
    topic: input.topic,
    date: input.date,
    time: input.time,
    mode: input.mode,
    location: input.location,
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function deleteSession(id: string): Promise<{ ok: boolean; message?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: 'Supabase belum dikonfigurasi' };

  const { data, error } = await supabase.from('study_sessions').delete().eq('id', id).select('id');
  if (error) return { ok: false, message: error.message };
  if (!data || data.length === 0) {
    return { ok: false, message: 'Hanya pembuat sesi yang bisa menghapus sesi ini' };
  }
  return { ok: true };
}

// ------------------------------------------------------------------ messages

export type ChatMessage = {
  id: string;
  body: string;
  fromMe: boolean;
  createdAt: string;
};

export async function fetchMessages(peerHandle: string): Promise<{
  ok: boolean;
  messages: ChatMessage[];
  message?: string;
}> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, messages: [], message: 'Supabase belum dikonfigurasi' };

  const me = await currentUserId();
  const peer = await profileIdByHandle(peerHandle);
  if (!me || !peer) return { ok: false, messages: [], message: 'Profil tidak ditemukan' };

  // RLS sudah membatasi ke pengirim/penerima; filter di sini untuk kejelasan.
  const { data, error } = await supabase
    .from('messages')
    .select('id, body, sender_id, created_at')
    .or(
      `and(sender_id.eq.${me},recipient_id.eq.${peer}),and(sender_id.eq.${peer},recipient_id.eq.${me})`
    )
    .order('created_at', { ascending: true });

  if (error) return { ok: false, messages: [], message: error.message };

  const rows = data as { id: string; body: string; sender_id: string; created_at: string }[];
  return {
    ok: true,
    messages: rows.map((row) => ({
      id: row.id,
      body: row.body,
      fromMe: row.sender_id === me,
      createdAt: row.created_at,
    })),
  };
}

export async function sendMessage(
  peerHandle: string,
  body: string
): Promise<{ ok: boolean; message?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: 'Supabase belum dikonfigurasi' };

  const me = await currentUserId();
  const peer = await profileIdByHandle(peerHandle);
  if (!me || !peer) return { ok: false, message: 'Profil tidak ditemukan' };

  const trimmed = body.trim();
  if (!trimmed) return { ok: false, message: 'Pesan kosong' };

  const { error } = await supabase
    .from('messages')
    .insert({ sender_id: me, recipient_id: peer, body: trimmed.slice(0, 4000) });

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

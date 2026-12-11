import {
  DEFAULT_USER,
  LEARNING_STYLE_VALUES,
  slugifyUser,
  type SessionUser,
  type StandaloneLearningStyle,
} from '@/lib/models';
import { getSupabase } from '@/lib/supabase';

export type AuthResult =
  | { ok: true; user: SessionUser | null }
  | { ok: false; message: string };

type ProfileRow = {
  id: string;
  handle: string;
  display_name: string;
  bio: string | null;
  gender: string | null;
  learning_styles: string[] | null;
  discord_id: string | null;
  topics: string[] | null;
  location: string | null;
  availability: string | null;
};

const PROFILE_SELECT =
  'id, handle, display_name, bio, gender, learning_styles, discord_id, topics, location, availability';

export async function profileFromAuth(): Promise<SessionUser | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data: sessionData } = await supabase.auth.getSession();
  const authUser = sessionData.session?.user;
  if (!authUser) return null;

  const oauthDiscordId = (authUser.identities ?? [])
    .filter((identity) => identity.provider === 'discord')
    .map((identity) => identity.identity_data?.provider_id)
    .find((value): value is string => typeof value === 'string' && value.length > 0);

  const { data: profile, error } = await supabase
    .from('profiles')
    .select(PROFILE_SELECT)
    .eq('id', authUser.id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  const row = profile as ProfileRow | null;
  const resolvedDiscordId = row?.discord_id ?? oauthDiscordId ?? undefined;

  if (!row?.discord_id && oauthDiscordId) {
    await supabase.from('profiles').update({ discord_id: oauthDiscordId }).eq('id', authUser.id);
  }

  const fallbackSlug = slugifyUser(authUser.email ?? authUser.id);

  return {
    userId: row?.handle ? row.handle : fallbackSlug,
    name: row?.display_name ?? authUser.email?.split('@')[0] ?? DEFAULT_USER.name,
    handle: row?.handle ? `@${row.handle}` : `@${fallbackSlug}`,
    email: authUser.email ?? '',
    bio: row?.bio ?? '',
    gender: row?.gender === 'female' ? 'female' : 'male',
    learningStyles: (row?.learning_styles ?? []).filter((style): style is StandaloneLearningStyle =>
      LEARNING_STYLE_VALUES.includes(style as StandaloneLearningStyle)
    ),
    discordId: resolvedDiscordId,
    topics: row?.topics ?? [],
    location: row?.location ?? '',
    availability: row?.availability ?? '',
  };
}

export async function signInWithPassword(email: string, password: string): Promise<AuthResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: 'Supabase belum dikonfigurasi' };

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { ok: false, message: error.message };

  try {
    return { ok: true, user: await profileFromAuth() };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}

export async function signUpWithPassword(input: {
  email: string;
  password: string;
  displayName: string;
  handle: string;
  gender: 'male' | 'female';
}): Promise<AuthResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: 'Supabase belum dikonfigurasi' };

  const handle = slugifyUser(input.handle);
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: { data: { display_name: input.displayName.trim(), handle, gender: input.gender } },
  });

  if (error) return { ok: false, message: error.message };

  if (data.user && data.session) {
    await supabase.from('profiles').update({ gender: input.gender }).eq('id', data.user.id);
  }

  if (!data.session) {
    return {
      ok: false,
      message: 'Pendaftaran berhasil. Cek email untuk konfirmasi sebelum masuk.',
    };
  }

  try {
    return { ok: true, user: await profileFromAuth() };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}

export async function signOutRemote(): Promise<void> {
  const supabase = getSupabase();
  if (supabase) await supabase.auth.signOut();
}

export async function restoreAuthSession(): Promise<SessionUser | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    return await profileFromAuth();
  } catch {
    return null;
  }
}

export async function saveProfileRemote(user: SessionUser): Promise<AuthResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: true, user };

  const { data: sessionData } = await supabase.auth.getSession();
  const authUser = sessionData.session?.user;
  if (!authUser) return { ok: false, message: 'Sesi berakhir, silakan masuk ulang' };

  const { error } = await supabase
    .from('profiles')
    .update({
      display_name: user.name,
      handle: slugifyUser(user.handle),
      bio: user.bio,
      gender: user.gender ?? 'male',
      learning_styles: user.learningStyles ?? [],
      topics: user.topics ?? [],
      location: user.location ?? '',
      availability: user.availability ?? '',
      updated_at: new Date().toISOString(),
    })
    .eq('id', authUser.id);

  if (error) return { ok: false, message: error.message };
  return { ok: true, user };
}

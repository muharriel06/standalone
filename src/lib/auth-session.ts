export type StandaloneGender = 'male' | 'female';

export type StandaloneLearningStyle =
  | 'structured'
  | 'casual'
  | 'morning'
  | 'evening'
  | 'deep-focus'
  | 'discussion';

const LEARNING_STYLE_VALUES: StandaloneLearningStyle[] = [
  'structured',
  'casual',
  'morning',
  'evening',
  'deep-focus',
  'discussion',
];

export interface StandaloneSessionUser {
  userId: string;
  name: string;
  handle: string;
  email: string;
  bio: string;
  gender?: StandaloneGender;
  learningStyles?: StandaloneLearningStyle[];
  // Diisi setelah user menautkan akun Discord (dipakai voice gate).
  discordId?: string;
  topics?: string[];
  location?: string;
  availability?: string;
}

const SESSION_KEY = 'standalone_session_v1';

export const DEFAULT_USER: StandaloneSessionUser = {
  userId: 'muhe',
  name: 'Muhe',
  handle: '@muhe',
  email: 'muhe@standalone.com',
  bio: 'Belajar bahasa & desain bareng study partner, konsisten tiap minggu.',
  gender: 'male',
  learningStyles: ['structured', 'evening'],
};

export function slugifyUser(seed: string): string {
  const slug = seed
    .toLowerCase()
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || DEFAULT_USER.userId;
}

export function getSessionUser(): StandaloneSessionUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StandaloneSessionUser>;
    const rawStyles = parsed.learningStyles;
    return {
      userId: parsed.userId ?? slugifyUser(parsed.handle ?? parsed.name ?? DEFAULT_USER.userId),
      name: parsed.name ?? DEFAULT_USER.name,
      handle: parsed.handle ?? DEFAULT_USER.handle,
      email: parsed.email ?? DEFAULT_USER.email,
      bio: parsed.bio ?? DEFAULT_USER.bio,
      gender: parsed.gender === 'male' || parsed.gender === 'female' ? parsed.gender : 'male',
      discordId: typeof parsed.discordId === 'string' ? parsed.discordId : undefined,
      topics: Array.isArray(parsed.topics)
        ? parsed.topics.filter((topic): topic is string => typeof topic === 'string' && topic.length > 0)
        : [],
      location: typeof parsed.location === 'string' ? parsed.location : '',
      availability: typeof parsed.availability === 'string' ? parsed.availability : '',
      learningStyles: Array.isArray(rawStyles)
        ? rawStyles.filter((style): style is StandaloneLearningStyle =>
            LEARNING_STYLE_VALUES.includes(style as StandaloneLearningStyle)
          )
        : [],
    };
  } catch {
    return null;
  }
}

export function setSessionUser(user: StandaloneSessionUser): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSessionUser(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

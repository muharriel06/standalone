export type StandaloneGender = 'male' | 'female';

export type StandaloneLearningStyle =
  | 'structured'
  | 'casual'
  | 'morning'
  | 'evening'
  | 'deep-focus'
  | 'discussion';

export const LEARNING_STYLE_VALUES: StandaloneLearningStyle[] = [
  'structured',
  'casual',
  'morning',
  'evening',
  'deep-focus',
  'discussion',
];

export const LEARNING_STYLE_OPTIONS: { id: StandaloneLearningStyle; label: string }[] = [
  { id: 'structured', label: 'Terstruktur' },
  { id: 'casual', label: 'Santai' },
  { id: 'morning', label: 'Pagi' },
  { id: 'evening', label: 'Malam' },
  { id: 'deep-focus', label: 'Fokus mendalam' },
  { id: 'discussion', label: 'Banyak diskusi' },
];

export interface SessionUser {
  userId: string;
  name: string;
  handle: string;
  email: string;
  bio: string;
  gender?: StandaloneGender;
  learningStyles?: StandaloneLearningStyle[];
  discordId?: string;
  topics?: string[];
  location?: string;
  availability?: string;
}

export const DEFAULT_USER: SessionUser = {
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

export function normalizeUser(parsed: Partial<SessionUser>): SessionUser {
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
}

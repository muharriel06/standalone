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
  name: string;
  handle: string;
  email: string;
  bio: string;
  gender?: StandaloneGender;
  learningStyles?: StandaloneLearningStyle[];
}

export const DEFAULT_USER: SessionUser = {
  name: 'Muhe',
  handle: '@muhe',
  email: 'muhe@standalone.com',
  bio: 'Belajar bahasa & desain bareng study partner, konsisten tiap minggu.',
  gender: 'male',
  learningStyles: ['structured', 'evening'],
};

export function normalizeUser(parsed: Partial<SessionUser>): SessionUser {
  const rawStyles = parsed.learningStyles;
  return {
    name: parsed.name ?? DEFAULT_USER.name,
    handle: parsed.handle ?? DEFAULT_USER.handle,
    email: parsed.email ?? DEFAULT_USER.email,
    bio: parsed.bio ?? DEFAULT_USER.bio,
    gender: parsed.gender === 'male' || parsed.gender === 'female' ? parsed.gender : 'male',
    learningStyles: Array.isArray(rawStyles)
      ? rawStyles.filter((style): style is StandaloneLearningStyle =>
          LEARNING_STYLE_VALUES.includes(style as StandaloneLearningStyle)
        )
      : [],
  };
}

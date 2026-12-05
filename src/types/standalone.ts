export type Visibility = 'public' | 'unlisted' | 'private';

export type EntryKind = 'journal' | 'work';

export type JournalCategory =
  | 'Personal Journal'
  | 'Daily Thoughts'
  | 'Life Stories'
  | 'Ideas'
  | 'Reflections'
  | 'Lessons Learned'
  | 'Dreams & Goals'
  | 'Experiences'
  | 'Creative Works';

export type LifeChapter =
  | 'Awal Perjalanan'
  | 'Membangun Mandiri'
  | 'Refleksi Malam'
  | 'Arsip Karya';

export interface CommentItem {
  id: string;
  authorHandle: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface StandaloneEntry {
  id: string;
  slug: string;
  kind: EntryKind;
  title: string;
  excerpt: string;
  content: string;
  category: JournalCategory;
  chapter: LifeChapter;
  visibility: Visibility;
  tags: string[];
  authorName: string;
  authorHandle: string;
  publishedAt: string;
  eventDate?: string;
  coverImage?: string;
  coverAlt?: string;
  workCredit?: string;
  likes: number;
  comments: CommentItem[];
}

export interface TimelineNode {
  id: string;
  year: string;
  quarter: string;
  chapter: LifeChapter;
  title: string;
  shift: string;
  reflection: string;
}

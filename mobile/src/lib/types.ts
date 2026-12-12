export type CourseIconId = 'figma' | 'camera' | 'instagram' | 'pencil' | 'photoshop' | 'spanish';

export interface StudyCourse {
  id: string;
  title: string;
  author: string;
  topic: string;
  icon: CourseIconId;
  duration: string;
  rating: number;
  students: number;
  progress?: number;
}

export interface StudyPartner {
  id: string;
  name: string;
  handle: string;
  location: string;
  topics: string[];
  availability: string;
  rating: number;
  distanceKm: number;
}

export interface StudySession {
  id: string;
  topic: string;
  partnerId: string;
  partnerName: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  location: string;
}

export interface WeeklyHour {
  day: string;
  label: string;
  value: number;
}

export interface ClassReview {
  userId: string;
  userName: string;
  rating: number;
  comment?: string;
}

export interface CommunityClass {
  id: string;
  topic: string;
  hostId: string;
  hostName: string;
  hostHandle: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  channel?: string;
  location?: string;
  seats: number;
  participants: string[];
  note?: string;
  reviews?: ClassReview[];
  cycleStartedAt?: string;
  weeklyMembers?: string[];
}

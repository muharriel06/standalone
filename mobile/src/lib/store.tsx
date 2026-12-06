import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  INITIAL_CLASSES,
  INITIAL_SESSIONS,
  type CommunityClass,
  type StudySession,
} from '@/data/study-seed';
import {
  normalizeUser,
  type SessionUser,
  type StandaloneLearningStyle,
} from '@/lib/models';
import { classJoinState, isWeeklyMember, toLocalISODate } from '@/lib/helpers';
import { readJSON, removeKey, writeJSON } from '@/lib/storage';

const SESSION_KEY = 'standalone_session_v1';
const CLASSES_KEY = 'study_classes_v1';
const SESSIONS_KEY = 'study_sessions_v1';

interface StoreValue {
  ready: boolean;
  user: SessionUser | null;
  classes: CommunityClass[];
  sessions: StudySession[];
  toast: string | null;
  showToast: (message: string) => void;
  signIn: (user: SessionUser) => void;
  signOut: () => void;
  saveProfile: (user: SessionUser) => void;
  setLearningStyles: (styles: StandaloneLearningStyle[]) => void;
  joinClass: (cls: CommunityClass) => void;
  declineClass: (cls: CommunityClass) => void;
  restartClass: (cls: CommunityClass) => void;
  createClass: (cls: CommunityClass) => void;
  submitReview: (cls: CommunityClass, rating: number, comment?: string) => void;
  saveSession: (session: StudySession) => void;
  deleteSession: (id: string) => void;
  getClass: (id: string) => CommunityClass | undefined;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [classes, setClasses] = useState<CommunityClass[]>(INITIAL_CLASSES);
  const [sessions, setSessions] = useState<StudySession[]>(INITIAL_SESSIONS);
  const [toast, setToast] = useState<string | null>(null);

  const classesRef = useRef(classes);
  classesRef.current = classes;
  const sessionsRef = useRef(sessions);
  sessionsRef.current = sessions;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [storedUser, storedClasses, storedSessions] = await Promise.all([
        readJSON<Partial<SessionUser>>(SESSION_KEY),
        readJSON<CommunityClass[]>(CLASSES_KEY),
        readJSON<StudySession[]>(SESSIONS_KEY),
      ]);
      if (!active) return;
      if (storedUser) setUser(normalizeUser(storedUser));
      if (Array.isArray(storedClasses) && storedClasses.length > 0) setClasses(storedClasses);
      if (Array.isArray(storedSessions)) setSessions(storedSessions);
      setReady(true);
    })();
    return () => {
      active = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const persistClasses = useCallback((next: CommunityClass[]) => {
    setClasses(next);
    classesRef.current = next;
    void writeJSON(CLASSES_KEY, next);
  }, []);

  const persistSessions = useCallback((next: StudySession[]) => {
    setSessions(next);
    sessionsRef.current = next;
    void writeJSON(SESSIONS_KEY, next);
  }, []);

  const setUserAndPersist = useCallback((next: SessionUser) => {
    setUser(next);
    void writeJSON(SESSION_KEY, next);
  }, []);

  const signIn = useCallback(
    (next: SessionUser) => {
      const normalized = normalizeUser(next);
      setUserAndPersist(normalized);
      showToast(`Selamat datang, ${normalized.name}`);
    },
    [setUserAndPersist, showToast]
  );

  const signOut = useCallback(() => {
    setUser(null);
    void removeKey(SESSION_KEY);
  }, []);

  const saveProfile = useCallback(
    (next: SessionUser) => {
      setUserAndPersist(normalizeUser(next));
      showToast('Profile updated');
    },
    [setUserAndPersist, showToast]
  );

  const setLearningStyles = useCallback(
    (styles: StandaloneLearningStyle[]) => {
      if (!user) return;
      setUserAndPersist({ ...user, learningStyles: styles });
    },
    [user, setUserAndPersist]
  );

  const joinClass = useCallback(
    (cls: CommunityClass) => {
      if (!user) return;
      if (isWeeklyMember(cls, user.name)) return;
      const state = classJoinState(cls);
      if (!state.open) {
        showToast(`Enrollment closed - ${state.label.toLowerCase()}`);
        return;
      }
      const alreadyParticipant = cls.participants.includes(user.name);
      if (!alreadyParticipant && cls.participants.length >= cls.seats) {
        showToast('This class is full');
        return;
      }
      persistClasses(
        classesRef.current.map((item) =>
          item.id === cls.id
            ? {
                ...item,
                participants: alreadyParticipant
                  ? item.participants
                  : [...item.participants, user.name],
                weeklyMembers: [
                  ...(item.weeklyMembers ?? item.participants).filter(
                    (name) => name !== user.name
                  ),
                  user.name,
                ],
              }
            : item
        )
      );
      showToast('Kamu masuk kelas ini');
    },
    [user, persistClasses, showToast]
  );

  const declineClass = useCallback(
    (cls: CommunityClass) => {
      if (!user) return;
      persistClasses(
        classesRef.current.map((item) =>
          item.id === cls.id
            ? {
                ...item,
                participants: item.participants.filter((name) => name !== user.name),
                weeklyMembers: (item.weeklyMembers ?? item.participants).filter(
                  (name) => name !== user.name
                ),
              }
            : item
        )
      );
      showToast('Batal ikut kelas');
    },
    [user, persistClasses, showToast]
  );

  const restartClass = useCallback(
    (cls: CommunityClass) => {
      const next = new Date(`${cls.date}T${cls.time || '00:00'}:00`);
      if (!Number.isNaN(next.getTime())) next.setDate(next.getDate() + 7);
      const nextDate = Number.isNaN(next.getTime()) ? cls.date : toLocalISODate(next);
      persistClasses(
        classesRef.current.map((item) =>
          item.id === cls.id
            ? {
                ...item,
                date: nextDate,
                cycleStartedAt: new Date().toISOString(),
                participants: [item.hostName],
                weeklyMembers: [],
              }
            : item
        )
      );
      showToast('Minggu baru dibuka - accept untuk lanjut');
    },
    [persistClasses, showToast]
  );

  const createClass = useCallback(
    (cls: CommunityClass) => {
      persistClasses([cls, ...classesRef.current]);
      showToast('Class opened');
    },
    [persistClasses, showToast]
  );

  const submitReview = useCallback(
    (cls: CommunityClass, rating: number, comment?: string) => {
      if (!user) return;
      persistClasses(
        classesRef.current.map((item) => {
          if (item.id !== cls.id) return item;
          const others = (item.reviews ?? []).filter((review) => review.userName !== user.name);
          return {
            ...item,
            reviews: [...others, { userName: user.name, rating, comment }],
          };
        })
      );
      showToast('Review terkirim');
    },
    [user, persistClasses, showToast]
  );

  const saveSession = useCallback(
    (session: StudySession) => {
      persistSessions([session, ...sessionsRef.current]);
      showToast(`Session with ${session.partnerName} scheduled`);
    },
    [persistSessions, showToast]
  );

  const deleteSession = useCallback(
    (id: string) => {
      persistSessions(sessionsRef.current.filter((session) => session.id !== id));
      showToast('Session removed');
    },
    [persistSessions, showToast]
  );

  const getClass = useCallback(
    (id: string) => classes.find((cls) => cls.id === id),
    [classes]
  );

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      user,
      classes,
      sessions,
      toast,
      showToast,
      signIn,
      signOut,
      saveProfile,
      setLearningStyles,
      joinClass,
      declineClass,
      restartClass,
      createClass,
      submitReview,
      saveSession,
      deleteSession,
      getClass,
    }),
    [
      ready,
      user,
      classes,
      sessions,
      toast,
      showToast,
      signIn,
      signOut,
      saveProfile,
      setLearningStyles,
      joinClass,
      declineClass,
      restartClass,
      createClass,
      submitReview,
      saveSession,
      deleteSession,
      getClass,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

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

import { Linking } from 'react-native';

import {
  INITIAL_CLASSES,
  INITIAL_SESSIONS,
  PARTNERS,
  STANDALONE_DISCORD,
  type CommunityClass,
  type StudyPartner,
  type StudySession,
} from '@/data/study-seed';
import { classJoinState, isWeeklyMember, partnerFor, toLocalISODate } from '@/lib/helpers';
import { isSupabaseConfigured } from '@/lib/config';
import {
  DEFAULT_USER,
  normalizeUser,
  slugifyUser,
  type SessionUser,
  type StandaloneLearningStyle,
} from '@/lib/models';
import * as authService from '@/lib/services/auth-service';
import * as classService from '@/lib/services/class-service';
import * as chatService from '@/lib/services/chat-service';
import * as discordService from '@/lib/services/discord-link';
import * as partnerService from '@/lib/services/partner-service';
import * as voiceService from '@/lib/services/voice-service';
import { readJSON, removeKey, writeJSON } from '@/lib/storage';

const SESSION_KEY = 'standalone_session_v1';
const CLASSES_KEY = 'study_classes_v1';
const SESSIONS_KEY = 'study_sessions_v1';

export interface StoreValue {
  ready: boolean;
  configured: boolean;
  remote: boolean;
  user: SessionUser | null;
  classes: CommunityClass[];
  sessions: StudySession[];
  partners: StudyPartner[];
  toast: string | null;
  voiceBusy: string | null;
  partnerQuery: string;
  setPartnerQuery: (query: string) => void;
  showToast: (message: string) => void;
  openDiscord: (channel: string) => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  signUpWithPassword: (input: {
    email: string;
    password: string;
    displayName: string;
    handle: string;
    gender: 'male' | 'female';
  }) => Promise<{ ok: boolean; message?: string }>;
  signInDemo: (seed?: Partial<SessionUser>) => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (user: SessionUser) => Promise<{ ok: boolean; message?: string }>;
  setLearningStyles: (styles: StandaloneLearningStyle[]) => Promise<void>;
  joinClass: (cls: CommunityClass) => Promise<void>;
  declineClass: (cls: CommunityClass) => Promise<void>;
  restartClass: (cls: CommunityClass) => Promise<void>;
  createClass: (cls: CommunityClass) => Promise<boolean>;
  submitReview: (cls: CommunityClass, rating: number, comment?: string) => Promise<void>;
  saveSession: (session: StudySession) => Promise<boolean>;
  deleteSession: (id: string) => Promise<void>;
  getClass: (id: string) => CommunityClass | undefined;
  linkDiscord: (discordId: string) => Promise<{ ok: boolean; message?: string }>;
  unlinkDiscord: () => Promise<{ ok: boolean; message?: string }>;
  refresh: () => Promise<void>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [classes, setClasses] = useState<CommunityClass[]>(INITIAL_CLASSES);
  const [sessions, setSessions] = useState<StudySession[]>(INITIAL_SESSIONS);
  const [partners, setPartners] = useState<StudyPartner[]>(PARTNERS);
  const [toast, setToast] = useState<string | null>(null);
  const [remote, setRemote] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState<string | null>(null);
  const [voiceInfo, setVoiceInfo] = useState<voiceService.VoiceStatus | null>(null);
  const [partnerQuery, setPartnerQuery] = useState('');

  const classesRef = useRef(classes);
  const sessionsRef = useRef(sessions);
  useEffect(() => {
    classesRef.current = classes;
  }, [classes]);
  useEffect(() => {
    sessionsRef.current = sessions;
  }, [sessions]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const configured = isSupabaseConfigured();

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

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const [classResult, sessionResult, partnerResult] = await Promise.all([
      classService.fetchClasses(),
      chatService.fetchSessions(),
      partnerService.fetchPartners(),
    ]);
    if (classResult.ok) persistClasses(classResult.classes);
    if (sessionResult.ok) persistSessions(sessionResult.sessions);
    if (partnerResult.ok) setPartners(partnerResult.partners);
  }, [persistClasses, persistSessions]);

  const refreshClasses = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const result = await classService.fetchClasses();
    if (result.ok) persistClasses(result.classes);
  }, [persistClasses]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [storedUser, storedClasses, storedSessions] = await Promise.all([
          readJSON<Partial<SessionUser>>(SESSION_KEY),
          readJSON<CommunityClass[]>(CLASSES_KEY),
          readJSON<StudySession[]>(SESSIONS_KEY),
        ]);
        if (!active) return;
        if (storedUser) setUser(normalizeUser(storedUser));
        if (Array.isArray(storedClasses) && storedClasses.length > 0) setClasses(storedClasses);
        if (Array.isArray(storedSessions)) setSessions(storedSessions);

        if (configured) {
          const remoteUser = await authService.restoreAuthSession();
          if (!active) return;
          if (remoteUser) {
            setUser(remoteUser);
            setRemote(true);
            void writeJSON(SESSION_KEY, remoteUser);
            await refresh();
          }
          if (voiceService.isVoiceApiConfigured()) {
            const vStatus = await voiceService.fetchVoiceStatus();
            if (active) setVoiceInfo(vStatus);
          }
        }
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [configured, refresh]);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured()) {
        return { ok: false, message: 'Supabase belum dikonfigurasi. Gunakan mode demo.' };
      }
      const result = await authService.signInWithPassword(email, password);
      if (!result.ok) return { ok: false, message: result.message };
      const next = result.user ?? null;
      if (next) {
        setRemote(true);
        setUserAndPersist(next);
        await refresh();
        showToast(`Selamat datang, ${next.name}`);
      }
      return { ok: true };
    },
    [refresh, setUserAndPersist, showToast]
  );

  const signUpWithPassword = useCallback(
    async (input: {
      email: string;
      password: string;
      displayName: string;
      handle: string;
      gender: 'male' | 'female';
    }) => {
      if (!isSupabaseConfigured()) {
        return { ok: false, message: 'Supabase belum dikonfigurasi. Gunakan mode demo.' };
      }
      const result = await authService.signUpWithPassword(input);
      if (!result.ok) return { ok: false, message: result.message };
      const next = result.user ?? null;
      if (next) {
        setRemote(true);
        setUserAndPersist(next);
        await refresh();
        showToast(`Akun dibuat. Selamat datang, ${next.name}`);
      }
      return { ok: true };
    },
    [refresh, setUserAndPersist, showToast]
  );

  const signInDemo = useCallback(
    async (seed?: Partial<SessionUser>) => {
      const next = normalizeUser({
        ...DEFAULT_USER,
        ...seed,
        userId: DEFAULT_USER.userId,
        handle: DEFAULT_USER.handle,
      });
      setUserAndPersist(next);
      setRemote(false);
      showToast(`Mode demo — masuk sebagai ${next.name}`);
    },
    [setUserAndPersist, showToast]
  );

  const signOut = useCallback(async () => {
    await authService.signOutRemote();
    setRemote(false);
    setUser(null);
    setClasses(INITIAL_CLASSES);
    classesRef.current = INITIAL_CLASSES;
    setSessions(INITIAL_SESSIONS);
    sessionsRef.current = INITIAL_SESSIONS;
    setPartners(PARTNERS);
    void removeKey(SESSION_KEY);
    void removeKey(CLASSES_KEY);
    void removeKey(SESSIONS_KEY);
  }, []);

  const saveProfile = useCallback(
    async (next: SessionUser) => {
      const normalized = normalizeUser({ ...next, userId: slugifyUser(next.handle) });
      setUserAndPersist(normalized);

      if (!remote) {
        showToast('Profile updated');
        return { ok: true };
      }

      const result = await authService.saveProfileRemote(normalized);
      if (!result.ok) {
        if (user) setUserAndPersist(user);
        showToast(result.message ?? 'Gagal menyimpan profile');
        return { ok: false, message: result.message };
      }
      const fresh = await authService.profileFromAuth();
      if (fresh) setUserAndPersist(fresh);
      await refresh();
      showToast('Profile updated');
      return { ok: true };
    },
    [refresh, remote, setUserAndPersist, showToast, user]
  );

  const setLearningStyles = useCallback(
    async (styles: StandaloneLearningStyle[]) => {
      if (!user) return;
      await saveProfile({ ...user, learningStyles: styles });
    },
    [saveProfile, user]
  );

  const joinClass = useCallback(
    async (cls: CommunityClass) => {
      if (!user) return;
      if (isWeeklyMember(cls, user.userId)) return;
      const state = classJoinState(cls);
      if (!state.open) {
        showToast(`Enrollment closed - ${state.label.toLowerCase()}`);
        return;
      }
      const alreadyParticipant = cls.participants.includes(user.userId);
      if (!alreadyParticipant && cls.participants.length >= cls.seats) {
        showToast('This class is full');
        return;
      }

      if (remote) {
        const result = await classService.joinClass(cls.id);
        if (!result.ok) {
          showToast(result.message ?? 'Gagal join kelas');
          return;
        }
        await refreshClasses();
      } else {
        persistClasses(
          classesRef.current.map((item) =>
            item.id === cls.id
              ? {
                  ...item,
                  participants: alreadyParticipant
                    ? item.participants
                    : [...item.participants, user.userId],
                  weeklyMembers: [
                    ...(item.weeklyMembers ?? item.participants).filter(
                      (id) => id !== user.userId
                    ),
                    user.userId,
                  ],
                }
              : item
          )
        );
      }
      showToast('Kamu masuk kelas ini');
    },
    [persistClasses, refreshClasses, remote, showToast, user]
  );

  const declineClass = useCallback(
    async (cls: CommunityClass) => {
      if (!user) return;

      if (remote) {
        const result = await classService.leaveClass(cls.id);
        if (!result.ok) {
          showToast(result.message ?? 'Gagal keluar kelas');
          return;
        }
        await refreshClasses();
      } else {
        persistClasses(
          classesRef.current.map((item) =>
            item.id === cls.id
              ? {
                  ...item,
                  participants: item.participants.filter((id) => id !== user.userId),
                  weeklyMembers: (item.weeklyMembers ?? item.participants).filter(
                    (id) => id !== user.userId
                  ),
                }
              : item
          )
        );
      }
      showToast('Batal ikut kelas');
    },
    [persistClasses, refreshClasses, remote, showToast, user]
  );

  const restartClass = useCallback(
    async (cls: CommunityClass) => {
      if (!user) return;
      const isHost =
        cls.hostId === user.userId ||
        cls.hostHandle === user.handle ||
        cls.hostHandle === `@${user.userId}`;
      if (!isHost) {
        showToast('Hanya host yang bisa membuka minggu baru');
        return;
      }

      const next = new Date(`${cls.date}T${cls.time || '00:00'}:00`);
      if (!Number.isNaN(next.getTime())) next.setDate(next.getDate() + 7);
      const nextDate = Number.isNaN(next.getTime()) ? cls.date : toLocalISODate(next);

      if (remote) {
        const result = await classService.restartWeek(cls.id, nextDate);
        if (!result.ok) {
          showToast(result.message ?? 'Gagal membuka minggu baru');
          return;
        }
        await refreshClasses();
      } else {
        persistClasses(
          classesRef.current.map((item) =>
            item.id === cls.id
              ? {
                  ...item,
                  date: nextDate,
                  cycleStartedAt: new Date().toISOString(),
                  participants: [item.hostId],
                  weeklyMembers: [],
                }
              : item
          )
        );
      }
      showToast('Minggu baru dibuka - accept untuk lanjut');
    },
    [persistClasses, refreshClasses, remote, showToast, user]
  );

  const createClass = useCallback(
    async (cls: CommunityClass) => {
      if (remote) {
        const result = await classService.createClass({
          topic: cls.topic,
          date: cls.date,
          time: cls.time,
          mode: cls.mode,
          channel: cls.channel,
          location: cls.location,
          seats: cls.seats,
          note: cls.note,
        });
        if (!result.ok) {
          showToast(result.message ?? 'Gagal membuka kelas');
          return false;
        }
        await refreshClasses();
      } else {
        persistClasses([cls, ...classesRef.current]);
      }
      showToast('Class opened');
      return true;
    },
    [persistClasses, refreshClasses, remote, showToast]
  );

  const submitReview = useCallback(
    async (cls: CommunityClass, rating: number, comment?: string) => {
      if (!user) return;

      if (remote) {
        const result = await classService.submitReview(cls.id, rating, comment);
        if (!result.ok) {
          showToast(result.message ?? 'Gagal mengirim review');
          return;
        }
        await refreshClasses();
      } else {
        persistClasses(
          classesRef.current.map((item) => {
            if (item.id !== cls.id) return item;
            const others = (item.reviews ?? []).filter((review) => review.userId !== user.userId);
            return {
              ...item,
              reviews: [
                ...others,
                { userId: user.userId, userName: user.name, rating, comment },
              ],
            };
          })
        );
      }
      showToast('Review terkirim');
    },
    [persistClasses, refreshClasses, remote, showToast, user]
  );

  const saveSession = useCallback(
    async (session: StudySession) => {
      if (remote) {
        const result = await chatService.createSession({
          topic: session.topic,
          partnerHandle: partnerFor(session.partnerId)?.handle ?? session.partnerId,
          date: session.date,
          time: session.time,
          mode: session.mode,
          location: session.location,
        });
        if (!result.ok) {
          showToast(result.message ?? 'Gagal menyimpan sesi');
          return false;
        }
        const refreshed = await chatService.fetchSessions();
        if (refreshed.ok) persistSessions(refreshed.sessions);
      } else {
        persistSessions([session, ...sessionsRef.current]);
      }
      showToast(`Session with ${session.partnerName} scheduled`);
      return true;
    },
    [persistSessions, remote, showToast]
  );

  const deleteSession = useCallback(
    async (id: string) => {
      if (remote) {
        const result = await chatService.deleteSession(id);
        if (!result.ok) {
          showToast(result.message ?? 'Gagal menghapus sesi');
          return;
        }
        const refreshed = await chatService.fetchSessions();
        if (refreshed.ok) persistSessions(refreshed.sessions);
      } else {
        persistSessions(sessionsRef.current.filter((session) => session.id !== id));
      }
      showToast('Session removed');
    },
    [persistSessions, remote, showToast]
  );

  const linkDiscord = useCallback(
    async (discordId: string) => {
      if (!configured) {
        return { ok: false, message: 'Supabase belum dikonfigurasi' };
      }
      if (!remote) {
        return { ok: false, message: 'Masuk dengan akun Supabase dulu untuk menautkan Discord.' };
      }
      const result = await discordService.linkDiscordManually(discordId);
      if (result.ok && result.discordId && user) {
        setUserAndPersist({ ...user, discordId: result.discordId });
      }
      return result;
    },
    [configured, remote, setUserAndPersist, user]
  );

  const unlinkDiscord = useCallback(async () => {
    if (!configured) {
      return { ok: false, message: 'Supabase belum dikonfigurasi' };
    }
    if (!remote) {
      return { ok: false, message: 'Masuk dengan akun Supabase dulu untuk melepas tautan.' };
    }
    const result = await discordService.unlinkDiscord();
    if (result.ok && user) {
      const next = { ...user };
      delete next.discordId;
      setUserAndPersist(next);
    }
    return result;
  }, [configured, remote, setUserAndPersist, user]);

  const getClass = useCallback(
    (id: string) => classes.find((cls) => cls.id === id),
    [classes]
  );

  const openDiscordApp = useCallback(
    async (channelLabel: string) => {
      const guildId = voiceInfo?.guildId;
      const channelId = voiceInfo?.channelIds?.[channelLabel];
      if (guildId && channelId) {
        try {
          await Linking.openURL(voiceService.discordChannelUrl(guildId, channelId));
          return;
        } catch {
          await Linking.openURL(voiceService.discordWebChannelUrl(guildId, channelId)).catch(
            () => undefined
          );
          return;
        }
      }
      await Linking.openURL(STANDALONE_DISCORD.inviteUrl).catch(() => undefined);
    },
    [voiceInfo]
  );

  const openDiscord = useCallback(
    async (channel: string) => {
      const label = channel || 'General Study';
      if (!voiceService.isVoiceApiConfigured()) {
        await openDiscordApp(label);
        showToast('Membuka Discord — akses voice belum terkunci otomatis');
        return;
      }

      setVoiceBusy(label);
      const result = await voiceService.joinVoice(label, user?.discordId ?? '');
      setVoiceBusy(null);

      if (result.ok) {
        let expiryLabel = 'jendela akses habis';
        if (result.expiresAt) {
          const parsed = new Date(result.expiresAt);
          if (!Number.isNaN(parsed.getTime())) {
            expiryLabel = parsed.toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            });
          }
        }
        showToast(`Akses #${label} dibuka sampai ${expiryLabel}`);
        await openDiscordApp(label);
        return;
      }

      await openDiscordApp(label);
      showToast(`Discord dibuka tanpa penguncian: ${result.message ?? 'backend belum siap'}`);
    },
    [openDiscordApp, showToast, user?.discordId]
  );

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      configured,
      remote,
      user,
      classes,
      sessions,
      partners,
      toast,
      voiceBusy,
      partnerQuery,
      setPartnerQuery,
      showToast,
      openDiscord,
      signInWithPassword,
      signUpWithPassword,
      signInDemo,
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
      linkDiscord,
      unlinkDiscord,
      refresh,
    }),
    [
      ready,
      configured,
      remote,
      user,
      classes,
      sessions,
      partners,
      toast,
      voiceBusy,
      partnerQuery,
      showToast,
      openDiscord,
      signInWithPassword,
      signUpWithPassword,
      signInDemo,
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
      linkDiscord,
      unlinkDiscord,
      refresh,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

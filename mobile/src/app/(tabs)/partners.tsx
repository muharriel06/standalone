import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ClassCard } from '@/components/class-card';
import { PageHeader, Screen } from '@/components/screen';
import { Avatar } from '@/components/ui';
import type { CommunityClass } from '@/lib/types';
import {
  classJoinState,
  nextReminder,
  rankClasses,
  recommendClasses,
  suggestTopics,
  type RankedClass,
} from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow } from '@/lib/theme';

export default function PartnersScreen() {
  const {
    user,
    classes,
    partnerQuery,
    setPartnerQuery,
    joinClass,
    declineClass,
    topicVocab,
  } = useStore();

  const learningStyles = useMemo(() => user?.learningStyles ?? [], [user]);

  const openClasses = useMemo(
    () => classes.filter((cls) => classJoinState(cls).open),
    [classes]
  );

  const matches = useMemo(() => {
    const q = partnerQuery.trim().toLowerCase();
    if (!q) return openClasses;
    return openClasses.filter(
      (cls) =>
        cls.topic.toLowerCase().includes(q) ||
        (cls.location ?? '').toLowerCase().includes(q) ||
        (cls.channel ?? '').toLowerCase().includes(q) ||
        cls.hostName.toLowerCase().includes(q)
    );
  }, [partnerQuery, openClasses]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommunityClass[]>();
    matches.forEach((cls) => {
      const key = cls.mode === 'Online' ? 'Online · Discord' : cls.location || 'Other';
      const list = map.get(key) ?? [];
      list.push(cls);
      map.set(key, list);
    });
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [matches]);

  const topics = useMemo(
    () => Array.from(new Set(openClasses.map((cls) => cls.topic))),
    [openClasses]
  );

  const aiMatches = useMemo(
    () => rankClasses(openClasses, partnerQuery, learningStyles, topicVocab).slice(0, 3),
    [openClasses, partnerQuery, learningStyles, topicVocab]
  );

  const recommendations = useMemo(
    () => recommendClasses(openClasses, learningStyles),
    [openClasses, learningStyles]
  );

  const reminder = useMemo(
    () => (user ? nextReminder(classes, user.userId) : null),
    [classes, user]
  );

  const topicGaps = useMemo(() => suggestTopics(openClasses, 4, topicVocab), [openClasses, topicVocab]);

  if (!user) return null;

  return (
    <Screen topInset={false}>
      <PageHeader
        kicker="Match making"
        title="Find study partners"
        subtitle="Match with partners by topic and time."
      />

      {/* Search bar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={16} color={colors.faint} />
        <TextInput
          value={partnerQuery}
          onChangeText={setPartnerQuery}
          placeholder="Search classes by topic, host, or location"
          placeholderTextColor={colors.faint}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {partnerQuery ? (
          <Pressable onPress={() => setPartnerQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={17} color={colors.faint} />
          </Pressable>
        ) : null}
      </View>

      {/* AI Matchmaking Card */}
      <View style={styles.aiCard}>
        <View style={styles.aiHeader}>
          <View style={styles.aiHeaderLeft}>
            <View style={styles.aiBadge}>
              <Ionicons name="sparkles" size={15} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.aiKicker}>AI MATCHMAKING</Text>
              <Text style={styles.aiSub}>Reminder &amp; rekomendasi personal</Text>
            </View>
          </View>
          <View style={styles.styleBadge}>
            <View style={styles.styleDot} />
            <Text style={styles.styleText}>
              {learningStyles.length > 0
                ? `${learningStyles.length} preferensi aktif`
                : 'Gaya belajar belum diatur'}
            </Text>
          </View>
        </View>

        <View style={styles.aiBody}>
          {reminder ? (
            <View style={styles.reminderBox}>
              <View style={styles.reminderIcon}>
                <Ionicons name="notifications-outline" size={16} color={colors.ink} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.reminderKicker}>REMINDER</Text>
                <Text style={styles.reminderTitle} numberOfLines={1}>
                  {reminder.title}
                </Text>
                <Text style={styles.reminderDetail} numberOfLines={1}>
                  {reminder.detail}
                </Text>
              </View>
            </View>
          ) : null}

          {partnerQuery.trim() ? (
            aiMatches.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={styles.aiHint}>Paling cocok dengan pencarianmu:</Text>
                {aiMatches.map((match) => (
                  <AiMatchCard
                    key={match.cls.id}
                    match={match}
                    onDetail={(cls) =>
                      router.push({ pathname: '/class/[id]', params: { id: cls.id } })
                    }
                  />
                ))}
              </View>
            ) : (
              <View>
                <Text style={styles.aiHint}>Belum ada yang pas. Coba topik ini:</Text>
                <View style={styles.gapChips}>
                  {topicGaps.map((topic) => (
                    <Pressable
                      key={topic}
                      onPress={() => setPartnerQuery(topic)}
                      style={styles.gapChip}
                    >
                      <Text style={styles.gapChipText}>#{topic}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )
          ) : (
            <View style={{ gap: 12 }}>
              <View>
                <Text style={styles.aiHint}>
                  {learningStyles.length > 0
                    ? 'Partner yang cocok dengan gaya belajarmu:'
                    : 'Atur gaya belajar di Settings agar saran makin pas:'}
                </Text>
                {learningStyles.length > 0 ? (
                  <View style={{ gap: 8, marginTop: 8 }}>
                    {recommendations.map((match) => (
                      <AiMatchCard
                        key={match.cls.id}
                        match={match}
                        onDetail={(cls) =>
                          router.push({ pathname: '/class/[id]', params: { id: cls.id } })
                        }
                      />
                    ))}
                  </View>
                ) : null}
              </View>

              <View style={styles.dashedDivider}>
                <Text style={styles.aiHint}>Topik yang belum ada kelasnya minggu ini:</Text>
                <View style={styles.gapChips}>
                  {topicGaps.map((topic) => (
                    <Pressable
                      key={topic}
                      onPress={() => setPartnerQuery(topic)}
                      style={styles.gapChip}
                    >
                      <Text style={styles.gapChipText}>#{topic}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Topic filter pills */}
      <View style={styles.topicPills}>
        <Pressable
          onPress={() => setPartnerQuery('')}
          style={[styles.topicPill, !partnerQuery ? styles.topicPillActive : styles.topicPillIdle]}
        >
          <Text
            style={[
              styles.topicPillText,
              !partnerQuery ? styles.topicPillTextActive : styles.topicPillTextIdle,
            ]}
          >
            All topics
          </Text>
        </Pressable>
        {topics.map((topic) => {
          const active = partnerQuery.toLowerCase() === topic.toLowerCase();
          return (
            <Pressable
              key={topic}
              onPress={() => setPartnerQuery(topic)}
              style={[styles.topicPill, active ? styles.topicPillActive : styles.topicPillIdle]}
            >
              <Text
                style={[
                  styles.topicPillText,
                  active ? styles.topicPillTextActive : styles.topicPillTextIdle,
                ]}
              >
                {topic}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Community classes */}
      <View style={styles.classesSection}>
        <View style={styles.classesHeader}>
          <Text style={styles.classesHeading}>Community classes</Text>
          <Pressable
            onPress={() => router.push('/open-class')}
            style={({ pressed }) => [styles.openClassBtn, pressed && { opacity: 0.82 }]}
          >
            <Ionicons name="add" size={14} color="#ffffff" />
            <Text style={styles.openClassBtnText}>Buka kelas</Text>
          </Pressable>
        </View>

        {matches.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {classes.length === 0
                ? 'No open classes yet'
                : openClasses.length === 0
                  ? 'No open classes right now'
                  : 'No classes match your search'}
            </Text>
          </View>
        ) : (
          grouped.map(([location, list]) => (
            <View key={location} style={styles.groupBlock}>
              <View style={styles.groupHeader}>
                <Ionicons
                  name={location.startsWith('Online') ? 'headset-outline' : 'location-outline'}
                  size={15}
                  color={colors.ink}
                />
                <Text style={styles.groupTitle}>{location}</Text>
                <Text style={styles.groupCount}>
                  · {list.length} {list.length === 1 ? 'class' : 'classes'}
                </Text>
              </View>
              <View style={styles.groupList}>
                {list.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    userId={user.userId}
                    onJoin={joinClass}
                    onDetail={(selected) =>
                      router.push({ pathname: '/class/[id]', params: { id: selected.id } })
                    }
                    onDecline={declineClass}
                  />
                ))}
              </View>
            </View>
          ))
        )}
      </View>
    </Screen>
  );
}

function AiMatchCard({
  match,
  onDetail,
}: {
  match: RankedClass;
  onDetail: (cls: CommunityClass) => void;
}) {
  const cls = match.cls;
  const seatsLeft = Math.max(cls.seats - cls.participants.length, 0);

  return (
    <Pressable
      onPress={() => onDetail(cls)}
      style={({ pressed }) => [aiStyles.card, pressed && { opacity: 0.88 }]}
    >
      <Avatar name={cls.hostName} size={38} shape="circle" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={aiStyles.topRow}>
          <Text style={aiStyles.topic} numberOfLines={1}>
            {cls.topic}
          </Text>
          <View style={aiStyles.timePill}>
            <Text style={aiStyles.timeText}>{cls.time}</Text>
          </View>
        </View>
        <Text style={aiStyles.meta} numberOfLines={1}>
          {cls.hostName} ·{' '}
          {cls.mode === 'Online' ? cls.channel ?? 'Online' : cls.location ?? 'Offline'}
          {seatsLeft > 0 ? ` · ${seatsLeft} kursi` : ' · penuh'}
        </Text>
        <View style={aiStyles.reasonRow}>
          <Ionicons name="sparkles" size={11} color={colors.ink} />
          <Text style={aiStyles.reasonText} numberOfLines={1}>
            {match.reason}
          </Text>
        </View>
      </View>
      <View style={aiStyles.detailPill}>
        <Text style={aiStyles.detailPillText}>Detail</Text>
        <Ionicons name="arrow-forward" size={12} color="#ffffff" />
      </View>
    </Pressable>
  );
}

const aiStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topic: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  timePill: {
    borderRadius: radius.pill,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  timeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 9,
    color: colors.muted,
  },
  meta: {
    marginTop: 2,
    fontSize: 10,
    color: colors.muted,
  },
  reasonRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reasonText: {
    flex: 1,
    fontSize: 10,
    color: colors.muted,
  },
  detailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  detailPillText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
});

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    ...shadow.card,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  aiCard: {
    overflow: 'hidden',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.card,
    ...shadow.subtle,
  },
  aiHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    backgroundColor: '#fafaf9',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  aiHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aiBadge: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiKicker: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    color: colors.muted,
  },
  aiSub: {
    fontSize: 11,
    color: colors.faint,
  },
  styleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  styleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  styleText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: colors.muted,
  },
  aiBody: {
    padding: 16,
    gap: 12,
  },
  reminderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: '#f7f7f5',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  reminderIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.subtle,
  },
  reminderKicker: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    color: colors.faint,
  },
  reminderTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  reminderDetail: {
    fontSize: 10,
    color: colors.muted,
  },
  aiHint: {
    fontSize: 11,
    color: colors.muted,
  },
  dashedDivider: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.08)',
    borderStyle: 'dashed',
    paddingTop: 12,
  },
  gapChips: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  gapChip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.07)',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  gapChipText: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.sub,
  },
  topicPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  topicPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  topicPillActive: {
    backgroundColor: colors.ink,
  },
  topicPillIdle: {
    backgroundColor: colors.card,
  },
  topicPillText: {
    fontSize: 11,
    fontWeight: '500',
  },
  topicPillTextActive: {
    color: '#ffffff',
  },
  topicPillTextIdle: {
    color: colors.sub,
  },
  classesSection: {
    marginTop: 8,
  },
  classesHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  classesHeading: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  openClassBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  openClassBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
  emptyCard: {
    marginTop: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.card,
    padding: 32,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  groupBlock: {
    marginTop: 24,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  groupCount: {
    fontSize: 11,
    color: colors.faint,
  },
  groupList: {
    marginTop: 12,
    gap: 12,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ClassCard } from '@/components/class-card';
import { PageHeader, Screen } from '@/components/screen';
import { Card, Chip, Pill, Stars, SectionHeading } from '@/components/ui';
import { COURSE_TOPICS, type CommunityClass } from '@/data/study-seed';
import {
  nextReminder,
  rankClasses,
  recommendClasses,
  suggestTopics,
  type RankedClass,
} from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

export default function PartnersScreen() {
  const { user, classes } = useStore();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');

  const userStyles = user?.learningStyles ?? [];

  const reminder = useMemo(
    () => (user ? nextReminder(classes, user.name) : null),
    [classes, user]
  );

  const aiMatches = useMemo(
    () => (query.trim() ? rankClasses(classes, query, userStyles).slice(0, 4) : []),
    [classes, query, userStyles]
  );

  const recommendations = useMemo(
    () => recommendClasses(classes, userStyles, 3),
    [classes, userStyles]
  );

  const topicGaps = useMemo(() => suggestTopics(classes, 4), [classes]);

  const filtered = useMemo(() => {
    if (query.trim()) {
      return rankClasses(classes, query, userStyles).map((match) => match.cls);
    }
    if (topic) {
      return classes.filter((cls) => cls.topic === topic);
    }
    return classes;
  }, [classes, query, userStyles, topic]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommunityClass[]>();
    filtered.forEach((cls) => {
      const key = cls.mode === 'Online' ? 'Online · Discord' : cls.location ?? 'Offline';
      const list = map.get(key) ?? [];
      list.push(cls);
      map.set(key, list);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  if (!user) return null;

  return (
    <Screen>
      <PageHeader
        kicker="Discover"
        title="Find study partners"
        subtitle="Cocokkan kelas berdasarkan topik, gaya belajar, dan waktu."
        right={
          <Pressable
            onPress={() => router.push('/open-class')}
            style={styles.openButton}
            hitSlop={6}
          >
            <Ionicons name="add" size={18} color="#fff" />
          </Pressable>
        }
      />

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={17} color={colors.faint} style={styles.searchIcon} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Cari topik, host, atau lokasi"
          placeholderTextColor={colors.faint}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={17} color={colors.faint} />
          </Pressable>
        ) : null}
      </View>

      <Card>
        <View style={styles.aiHeader}>
          <View style={styles.aiBadge}>
            <Ionicons name="sparkles" size={13} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.aiKicker}>AI matchmaking</Text>
            <Text style={styles.aiSub}>Reminder & rekomendasi personal</Text>
          </View>
          <Pill
            label={userStyles.length > 0 ? `${userStyles.length} preferensi` : 'Set gaya belajar'}
            tone={userStyles.length > 0 ? 'green' : 'amber'}
          />
        </View>

        {reminder ? (
          <View style={styles.reminder}>
            <Ionicons name="notifications-outline" size={16} color={colors.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>{reminder.title}</Text>
              <Text style={styles.reminderDetail}>{reminder.detail}</Text>
            </View>
          </View>
        ) : null}

        <View style={{ marginTop: spacing.md }}>
          {query.trim() ? (
            aiMatches.length > 0 ? (
              <View style={{ gap: spacing.sm }}>
                <Text style={styles.aiHint}>Paling cocok dengan pencarianmu:</Text>
                {aiMatches.map((match) => (
                  <AiMatchRow
                    key={match.cls.id}
                    match={match}
                    onPress={() =>
                      router.push({ pathname: '/class/[id]', params: { id: match.cls.id } })
                    }
                  />
                ))}
              </View>
            ) : (
              <View style={{ gap: spacing.sm }}>
                <Text style={styles.aiHint}>Belum ada yang pas. Coba topik ini:</Text>
                <View style={styles.chips}>
                  {topicGaps.map((item) => (
                    <Chip key={item} label={`#${item}`} active={false} onPress={() => setQuery(item)} />
                  ))}
                </View>
              </View>
            )
          ) : (
            <View style={{ gap: spacing.md }}>
              {userStyles.length > 0 ? (
                <View style={{ gap: spacing.sm }}>
                  <Text style={styles.aiHint}>Partner yang cocok dengan gaya belajarmu:</Text>
                  {recommendations.map((match) => (
                    <AiMatchRow
                      key={match.cls.id}
                      match={match}
                      onPress={() =>
                        router.push({ pathname: '/class/[id]', params: { id: match.cls.id } })
                      }
                    />
                  ))}
                </View>
              ) : (
                <Text style={styles.aiHint}>
                  Atur gaya belajar di Settings agar saran makin pas.
                </Text>
              )}
              <View style={{ gap: spacing.sm }}>
                <Text style={styles.aiHint}>Topik yang belum ada kelasnya minggu ini:</Text>
                <View style={styles.chips}>
                  {topicGaps.map((item) => (
                    <Chip
                      key={item}
                      label={`#${item}`}
                      active={topic === item}
                      onPress={() => setTopic(item)}
                    />
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>
      </Card>

      <View style={styles.chips}>
        <Chip label="All topics" active={!topic} onPress={() => setTopic('')} />
        {COURSE_TOPICS.map((item) => (
          <Chip key={item} label={item} active={topic === item} onPress={() => setTopic(item)} />
        ))}
      </View>

      <View>
        <SectionHeading
          title="Community classes"
          subtitle={`${filtered.length} kelas ditemukan`}
        />
        {grouped.length === 0 ? (
          <Card>
            <Text style={styles.empty}>Tidak ada kelas yang cocok. Coba topik lain.</Text>
          </Card>
        ) : (
          <View style={{ gap: spacing.xl }}>
            {grouped.map(([location, list]) => (
              <View key={location} style={{ gap: spacing.md }}>
                <View style={styles.groupHeader}>
                  <Ionicons
                    name={location.startsWith('Online') ? 'headset' : 'location'}
                    size={15}
                    color={colors.sub}
                  />
                  <Text style={styles.groupTitle}>{location}</Text>
                  <Text style={styles.groupCount}>
                    · {list.length} {list.length === 1 ? 'class' : 'classes'}
                  </Text>
                </View>
                {list.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    userName={user.name}
                    onPress={() => router.push({ pathname: '/class/[id]', params: { id: cls.id } })}
                  />
                ))}
              </View>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

function AiMatchRow({ match, onPress }: { match: RankedClass; onPress: () => void }) {
  const stats = match.cls.reviews ?? [];
  const avg = stats.length
    ? stats.reduce((sum, review) => sum + review.rating, 0) / stats.length
    : 0;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [aiStyles.row, pressed && { opacity: 0.85 }]}
    >
      <View style={aiStyles.icon}>
        <Ionicons name="sparkles" size={15} color={colors.ink} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={aiStyles.title} numberOfLines={1}>
          {match.cls.topic} · {match.cls.hostName}
        </Text>
        <Text style={aiStyles.reason} numberOfLines={2}>
          {match.reason}
        </Text>
        {avg > 0 ? <Stars value={avg} size={11} showValue count={stats.length} /> : null}
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.faint} />
    </Pressable>
  );
}

const aiStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#f7f7f5',
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  title: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.ink,
  },
  reason: {
    fontSize: 11,
    color: colors.muted,
    marginBottom: 2,
  },
});

const styles = StyleSheet.create({
  openButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 48,
    ...shadow.card,
  },
  searchIcon: {},
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  aiBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiKicker: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  aiSub: {
    fontSize: 11,
    color: colors.faint,
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#f7f7f5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  reminderTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  reminderDetail: {
    fontSize: 10.5,
    color: colors.muted,
  },
  aiHint: {
    fontSize: 11.5,
    color: colors.muted,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  empty: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  groupCount: {
    fontSize: 11,
    color: colors.faint,
  },
});

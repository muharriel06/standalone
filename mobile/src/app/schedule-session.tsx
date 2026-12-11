import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Avatar, Button, Card, Chip } from '@/components/ui';
import {
  COURSE_TOPICS,
  PARTNERS,
  PARTNER_ROOM,
  STANDALONE_DISCORD,
  type StudySession,
} from '@/data/study-seed';
import { toLocalISODate } from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

export default function ScheduleSessionScreen() {
  const params = useLocalSearchParams<{
    partnerId?: string;
    partnerName?: string;
    topic?: string;
  }>();
  const { saveSession, partners, remote, showToast } = useStore();
  const availablePartners = remote ? partners : partners.length > 0 ? partners : PARTNERS;

  const initialPartner =
    availablePartners.find((partner) => partner.id === params.partnerId) ??
    availablePartners.find((partner) => partner.name === params.partnerName) ??
    availablePartners.find((partner) => partner.topics.includes(params.topic ?? '')) ??
    availablePartners[0];
  const initialRoom = initialPartner ? PARTNER_ROOM[initialPartner.id] : undefined;

  const [partnerId, setPartnerId] = useState(initialPartner?.id ?? '');
  const [topic, setTopic] = useState(params.topic || initialPartner?.topics[0] || '');
  const [date, setDate] = useState(() => toLocalISODate());
  const [time, setTime] = useState('19:00');
  const [mode, setMode] = useState<'Online' | 'Offline'>(initialRoom?.mode ?? 'Online');
  const [channel, setChannel] = useState(initialRoom?.channel ?? STANDALONE_DISCORD.channels[0]);
  const [location, setLocation] = useState(initialPartner?.location ?? '');

  const selectedPartner =
    availablePartners.find((partner) => partner.id === partnerId) ?? availablePartners[0];
  const topicOptions = useMemo(
    () =>
      selectedPartner
        ? Array.from(new Set([topic, ...COURSE_TOPICS, ...selectedPartner.topics]))
        : topic
          ? [topic]
          : [],
    [topic, selectedPartner]
  );

  const selectPartner = (id: string) => {
    const partner = availablePartners.find((item) => item.id === id);
    const room = PARTNER_ROOM[id];
    setPartnerId(id);
    setChannel(room?.channel ?? STANDALONE_DISCORD.channels[0]);
    if (partner) {
      setLocation(partner.location);
      if (!topic) setTopic(partner.topics[0]);
    }
  };

  const submit = async () => {
    if (!selectedPartner) {
      showToast('Pilih study partner dulu');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      showToast('Format tanggal harus YYYY-MM-DD');
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(time.trim())) {
      showToast('Format jam harus HH:MM');
      return;
    }
    const session: StudySession = {
      id: `session-${Date.now()}`,
      topic,
      partnerId: selectedPartner.id,
      partnerName: selectedPartner.name,
      date,
      time,
      mode,
      location: mode === 'Online' ? channel : location.trim() || selectedPartner.location,
    };
    const saved = await saveSession(session);
    if (saved) router.back();
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.back} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Atur sesi</Text>
        <View style={{ width: 38 }} />
      </View>

      <View>
        <Text style={styles.title}>Jadwalkan sesi belajar</Text>
        <Text style={styles.subtitle}>
          Kunci waktu dengan study partner — otomatis muncul di schedule.
        </Text>
      </View>

      {!selectedPartner ? (
        <Card style={{ gap: spacing.sm }}>
          <Text style={styles.title}>Belum ada study partner</Text>
          <Text style={styles.subtitle}>
            Partner muncul dari pengguna yang mengisi topik belajarnya. Minta teman mengisi
            profil atau atur sesi dari kelas komunitas.
          </Text>
          <Button label="Kembali" icon="chevron-back" onPress={() => router.back()} full />
        </Card>
      ) : (
      <Card style={{ gap: spacing.lg }}>
        <View style={{ gap: spacing.sm }}>
          <Text style={styles.label}>Study partner</Text>
          <View style={{ gap: spacing.sm }}>
            {availablePartners.map((partner) => {
              const active = partner.id === selectedPartner.id;
              return (
                <Pressable
                  key={partner.id}
                  onPress={() => selectPartner(partner.id)}
                  style={[styles.partnerRow, active && styles.partnerRowActive]}
                >
                  <Avatar name={partner.name} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.partnerName}>{partner.name}</Text>
                    <Text style={styles.partnerMeta} numberOfLines={1}>
                      {partner.location} · {partner.topics[0]}
                    </Text>
                  </View>
                  <Ionicons
                    name={active ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={active ? colors.ink : colors.line}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.label}>Topic</Text>
          <View style={styles.chips}>
            {topicOptions.map((option) => (
              <Chip key={option} label={option} active={topic === option} onPress={() => setTopic(option)} />
            ))}
          </View>
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.label}>Tanggal</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.faint}
              autoCapitalize="none"
              style={styles.input}
            />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.label}>Jam</Text>
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="19:00"
              placeholderTextColor={colors.faint}
              style={styles.input}
            />
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.label}>Mode</Text>
          <View style={styles.chips}>
            {(['Online', 'Offline'] as const).map((option) => (
              <Chip key={option} label={option} active={mode === option} onPress={() => setMode(option)} />
            ))}
          </View>
        </View>

        {mode === 'Online' ? (
          <View style={{ gap: spacing.sm }}>
            <Text style={styles.label}>Discord channel</Text>
            <View style={styles.chips}>
              {STANDALONE_DISCORD.channels.map((option) => (
                <Chip
                  key={option}
                  label={`#${option}`}
                  active={channel === option}
                  onPress={() => setChannel(option)}
                />
              ))}
            </View>
          </View>
        ) : (
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Kemang, Jakarta"
              placeholderTextColor={colors.faint}
              style={styles.input}
            />
          </View>
        )}

        <Button label="Simpan sesi" icon="calendar" onPress={submit} full />
      </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  topTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.sub,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.ink,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.muted,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  partnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  partnerRowActive: {
    borderColor: colors.ink,
    backgroundColor: colors.bg,
  },
  partnerName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  partnerMeta: {
    marginTop: 1,
    fontSize: 11,
    color: colors.muted,
  },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 13 : 10,
    fontSize: 14,
    color: colors.ink,
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});

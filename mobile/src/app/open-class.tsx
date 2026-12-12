import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Card, Chip } from '@/components/ui';
import type { CommunityClass } from '@/lib/types';
import {
  CLASS_JOIN_CUTOFF_HOURS,
  suggestClassDraft,
  toLocalISODate,
} from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

const SEAT_OPTIONS = [4, 6, 8, 10, 12];

export default function OpenClassScreen() {
  const { user, classes, channels, topicVocab, createClass } = useStore();

  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(() => {
    const next = new Date();
    next.setDate(next.getDate() + 2);
    return toLocalISODate(next);
  });
  const [time, setTime] = useState('19:00');
  const [mode, setMode] = useState<'Online' | 'Offline'>('Online');
  const [channel, setChannel] = useState<string>(channels[0] ?? '');
  const [location, setLocation] = useState('');
  const [seats, setSeats] = useState(8);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [aiReason, setAiReason] = useState('');

  if (!user) return null;

  const applyAiDraft = () => {
    const draft = suggestClassDraft(classes, new Date(), topicVocab);
    setTopic(draft.topic);
    setNote(draft.note);
    setDate(draft.date);
    setTime(draft.time);
    setMode(draft.mode);
    setChannel(channels.includes(draft.channel) ? draft.channel : channels[0] ?? '');
    setSeats(draft.seats);
    setAiReason(draft.reason);
    setError('');
  };

  const submit = async () => {
    const cleanTopic = topic.trim();
    if (!cleanTopic) {
      setError('Tulis topik kelas dulu.');
      return;
    }
    if (mode === 'Online' && !channel) {
      setError('Belum ada channel Discord dari backend. Pilih mode tatap muka atau aktifkan backend voice.');
      return;
    }
    const start = new Date(`${date}T${time}:00`);
    if (Number.isNaN(start.getTime())) {
      setError('Isi tanggal dan jam dengan benar.');
      return;
    }
    const hours = (start.getTime() - Date.now()) / 36e5;
    if (hours < CLASS_JOIN_CUTOFF_HOURS) {
      setError('Kelas harus dibuka minimal 24 jam sebelum mulai.');
      return;
    }

    const cls: CommunityClass = {
      id: `class-${Date.now()}`,
      topic: cleanTopic,
      hostId: user.userId,
      hostName: user.name,
      hostHandle: user.handle,
      date,
      time,
      mode,
      channel: mode === 'Online' ? channel : undefined,
      location: mode === 'Offline' ? location.trim() || 'TBD' : undefined,
      seats: Math.max(2, Math.min(seats, 50)),
      participants: [user.userId],
      weeklyMembers: [user.userId],
      cycleStartedAt: new Date().toISOString(),
      note: note.trim() || undefined,
    };
    const created = await createClass(cls);
    if (created) router.back();
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.back} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Buka kelas</Text>
        <View style={{ width: 38 }} />
      </View>

      <Card style={styles.aiCard}>
        <View style={styles.aiRow}>
          <Ionicons name="sparkles" size={18} color={colors.ink} />
          <View style={{ flex: 1 }}>
            <Text style={styles.aiTitle}>Saran AI</Text>
            <Text style={styles.aiText}>
              {aiReason || 'Isi topik, catatan, dan slot dari kebutuhan komunitas.'}
            </Text>
          </View>
          <Pressable onPress={applyAiDraft} style={styles.aiButton}>
            <Text style={styles.aiButtonText}>{aiReason ? 'Isi ulang' : 'Suggest'}</Text>
          </Pressable>
        </View>
      </Card>

      <Card style={{ gap: spacing.lg }}>
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>Topic</Text>
          <TextInput
            value={topic}
            onChangeText={(value) => {
              setTopic(value);
              setError('');
            }}
            placeholder="Mis. Design system atau Spanish speaking"
            placeholderTextColor={colors.faint}
            style={styles.input}
          />
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.label}>Mode</Text>
          <View style={styles.chips}>
            {(['Online', 'Offline'] as const).map((option) => (
              <Chip
                key={option}
                label={option}
                active={mode === option}
                onPress={() => setMode(option)}
              />
            ))}
          </View>
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.label}>Tanggal</Text>
            <TextInput
              value={date}
              onChangeText={(value) => {
                setDate(value);
                setError('');
              }}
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
              onChangeText={(value) => {
                setTime(value);
                setError('');
              }}
              placeholder="19:00"
              placeholderTextColor={colors.faint}
              style={styles.input}
            />
          </View>
        </View>

        {mode === 'Online' ? (
          <View style={{ gap: spacing.sm }}>
            <Text style={styles.label}>Discord channel</Text>
            <View style={styles.chips}>
              {channels.map((option) => (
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

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.label}>Kursi</Text>
          <View style={styles.chips}>
            {SEAT_OPTIONS.map((option) => (
              <Chip
                key={option}
                label={`${option}`}
                active={seats === option}
                onPress={() => setSeats(option)}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: 6 }}>
          <Text style={styles.label}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Apa yang mau dikerjakan bareng?"
            placeholderTextColor={colors.faint}
            multiline
            style={[styles.input, styles.textarea]}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button label="Buka kelas" icon="add" onPress={submit} full />
      </Card>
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
  aiCard: {
    backgroundColor: colors.lineSoft,
    shadowOpacity: 0,
    elevation: 0,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  aiTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink,
  },
  aiText: {
    marginTop: 2,
    fontSize: 11,
    lineHeight: 15,
    color: colors.muted,
  },
  aiButton: {
    backgroundColor: colors.dark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  aiButtonText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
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
  textarea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
  error: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.red,
  },
});

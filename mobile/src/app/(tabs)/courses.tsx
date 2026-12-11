import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ClassCard } from '@/components/class-card';
import { PageHeader, Screen } from '@/components/screen';
import { ModalShell } from '@/components/ui';
import type { CommunityClass } from '@/data/study-seed';
import { classIsCompleted, findUserReview } from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, spacing } from '@/lib/theme';

const RATING_LABELS = ['', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus', 'Luar biasa'];

export default function CoursesScreen() {
  const { user, classes, voiceBusy, openDiscord, declineClass, submitReview } = useStore();
  const [reviewTarget, setReviewTarget] = useState<CommunityClass | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const mine = useMemo(() => {
    if (!user) return [];
    return classes
      .filter((cls) => cls.participants.includes(user.userId))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }, [classes, user]);

  if (!user) return null;

  const upcoming = mine.filter((cls) => !classIsCompleted(cls));
  const completed = mine.filter((cls) => classIsCompleted(cls));

  const openReviewModal = (cls: CommunityClass) => {
    const existing = findUserReview(cls, user.userId);
    setRating(existing?.rating ?? 0);
    setComment(existing?.comment ?? '');
    setReviewTarget(cls);
  };

  const handleSubmitReview = async () => {
    if (!reviewTarget || rating === 0) return;
    await submitReview(reviewTarget, rating, comment.trim() || undefined);
    setReviewTarget(null);
  };

  return (
    <Screen topInset={false}>
      <PageHeader
        kicker="My workspace"
        title="Courses"
        subtitle="All your accepted classes in one place."
      />

      {mine.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No accepted classes yet</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/partners')}
            style={({ pressed }) => [styles.emptyBtn, pressed && { opacity: 0.82 }]}
          >
            <Ionicons name="search" size={14} color="#ffffff" />
            <Text style={styles.emptyBtnText}>Find classes</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming</Text>
              <Text style={styles.sectionCount}>
                {upcoming.length} {upcoming.length === 1 ? 'class' : 'classes'}
              </Text>
            </View>
            {upcoming.length === 0 ? (
              <View style={styles.sectionEmpty}>
                <Text style={styles.sectionEmptyText}>No upcoming classes.</Text>
              </View>
            ) : (
              <View style={styles.list}>
                {upcoming.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    userId={user.userId}
                    allowVoice
                    voiceBusy={voiceBusy}
                    onJoinDiscord={openDiscord}
                    onDetail={(selected) =>
                      router.push({ pathname: '/class/[id]', params: { id: selected.id } })
                    }
                    onReview={openReviewModal}
                    onDecline={declineClass}
                  />
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Completed</Text>
              <Text style={styles.sectionCount}>
                {completed.length} {completed.length === 1 ? 'class' : 'classes'}
              </Text>
            </View>
            {completed.length === 0 ? (
              <View style={styles.sectionEmpty}>
                <Text style={styles.sectionEmptyText}>No completed classes yet.</Text>
              </View>
            ) : (
              <View style={styles.list}>
                {completed.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    userId={user.userId}
                    allowVoice
                    voiceBusy={voiceBusy}
                    onJoinDiscord={openDiscord}
                    onDetail={(selected) =>
                      router.push({ pathname: '/class/[id]', params: { id: selected.id } })
                    }
                    onReview={openReviewModal}
                    onDecline={declineClass}
                  />
                ))}
              </View>
            )}
          </View>
        </>
      )}

      <ModalShell
        visible={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Beri review"
      >
        <View style={{ gap: spacing.lg }}>
          <View style={styles.starPicker}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Pressable key={value} onPress={() => setRating(value)} hitSlop={6}>
                <Ionicons
                  name={value <= rating ? 'star' : 'star-outline'}
                  size={32}
                  color={value <= rating ? '#f59e0b' : '#d4d4d8'}
                />
              </Pressable>
            ))}
          </View>
          <Text style={styles.ratingHint}>
            {rating > 0 ? RATING_LABELS[rating] : 'Ketuk bintang untuk menilai'}
          </Text>

          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Komentar (opsional)</Text>
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Ceritakan pengalamanmu mengikuti kelas ini..."
              placeholderTextColor={colors.faint}
              multiline
              style={styles.reviewInput}
            />
          </View>

          <View style={{ gap: 8 }}>
            <Pressable
              onPress={handleSubmitReview}
              disabled={rating === 0}
              style={({ pressed }) => [
                styles.submitBtn,
                rating === 0 && { opacity: 0.4 },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.submitBtnText}>Kirim review</Text>
            </Pressable>
            <Pressable
              onPress={() => setReviewTarget(null)}
              style={styles.cancelBtn}
            >
              <Text style={styles.cancelBtnText}>Batal</Text>
            </Pressable>
          </View>
        </View>
      </ModalShell>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyBox: {
    marginTop: 4,
    borderRadius: 22,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.card,
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  emptyBtn: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  emptyBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  sectionCount: {
    fontSize: 11,
    color: colors.faint,
  },
  sectionEmpty: {
    marginTop: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.card,
    padding: 24,
    alignItems: 'center',
  },
  sectionEmptyText: {
    fontSize: 12,
    color: colors.muted,
  },
  list: {
    marginTop: 12,
    gap: 12,
  },
  starPicker: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  ratingHint: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.muted,
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 84,
    textAlignVertical: 'top',
    fontSize: 14,
    color: colors.ink,
  },
  submitBtn: {
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingVertical: 11,
    alignItems: 'center',
  },
  submitBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
  cancelBtn: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
});

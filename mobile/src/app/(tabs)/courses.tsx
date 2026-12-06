import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { ClassCard } from '@/components/class-card';
import { PageHeader, Screen } from '@/components/screen';
import { Button, EmptyState, SectionHeading } from '@/components/ui';
import { classIsCompleted } from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { spacing } from '@/lib/theme';

export default function CoursesScreen() {
  const { user, classes } = useStore();

  const mine = useMemo(() => {
    if (!user) return [];
    return classes
      .filter((cls) => cls.participants.includes(user.name))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }, [classes, user]);

  if (!user) return null;

  const upcoming = mine.filter((cls) => !classIsCompleted(cls));
  const completed = mine.filter((cls) => classIsCompleted(cls));

  return (
    <Screen>
      <PageHeader
        kicker="My workspace"
        title="Courses"
        subtitle="Semua kelas yang kamu ikuti dalam satu tempat."
      />

      {mine.length === 0 ? (
        <EmptyState
          icon="school-outline"
          title="Belum ada kelas"
          message="Ikuti kelas komunitas dulu, nanti kelasmu muncul di sini."
          action={
            <Button
              label="Cari kelas"
              icon="search"
              onPress={() => router.push('/(tabs)/partners')}
            />
          }
        />
      ) : (
        <>
          <View>
            <SectionHeading title="Upcoming" subtitle={`${upcoming.length} kelas`} />
            {upcoming.length === 0 ? (
              <EmptyState
                icon="calendar-outline"
                title="Tidak ada kelas mendatang"
                message="Yuk cari kelas baru atau buka kelas sendiri."
                action={
                  <Button
                    label="Buka kelas"
                    variant="light"
                    icon="add"
                    small
                    onPress={() => router.push('/open-class')}
                  />
                }
              />
            ) : (
              <View style={{ gap: spacing.md }}>
                {upcoming.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    userName={user.name}
                    onPress={() => router.push({ pathname: '/class/[id]', params: { id: cls.id } })}
                  />
                ))}
              </View>
            )}
          </View>

          <View>
            <SectionHeading title="Completed" subtitle={`${completed.length} kelas`} />
            {completed.length === 0 ? (
              <EmptyState
                icon="checkmark-done-outline"
                title="Belum ada kelas selesai"
                message="Kelas yang sudah lewat akan muncul di sini untuk kamu review."
              />
            ) : (
              <View style={{ gap: spacing.md }}>
                {completed.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    userName={user.name}
                    onPress={() => router.push({ pathname: '/class/[id]', params: { id: cls.id } })}
                  />
                ))}
              </View>
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

export const styles = StyleSheet.create({});

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PageHeader, Screen } from '@/components/screen';
import { Avatar, Button, Card, Chip, Pill } from '@/components/ui';
import {
  LEARNING_STYLE_OPTIONS,
  type StandaloneGender,
  type StandaloneLearningStyle,
} from '@/lib/models';
import { useStore } from '@/lib/store';
import { colors, radius, spacing } from '@/lib/theme';

export default function SettingsScreen() {
  const { user, saveProfile, signOut } = useStore();

  const [name, setName] = useState(user?.name ?? '');
  const [handle, setHandle] = useState(user?.handle ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [gender, setGender] = useState<StandaloneGender>(user?.gender ?? 'male');
  const [learningStyles, setLearningStyles] = useState<StandaloneLearningStyle[]>(
    user?.learningStyles ?? []
  );

  if (!user) return null;

  const toggleStyle = (style: StandaloneLearningStyle) => {
    setLearningStyles((prev) =>
      prev.includes(style) ? prev.filter((item) => item !== style) : [...prev, style]
    );
  };

  const handleSave = () => {
    saveProfile({
      ...user,
      name: name.trim() || user.name,
      handle: handle.trim() || user.handle,
      bio: bio.trim(),
      gender,
      learningStyles,
    });
  };

  const handleLogout = () => {
    signOut();
    router.replace('/');
  };

  return (
    <Screen>
      <PageHeader
        kicker="Account"
        title="Settings"
        subtitle="Atur bagaimana study partner melihatmu."
      />

      <Card>
        <View style={styles.profileRow}>
          <Avatar name={name || user.name} size={58} />
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{name || user.name}</Text>
            <Text style={styles.profileHandle}>{handle || user.handle}</Text>
            <View style={{ marginTop: 6 }}>
              <Pill label={user.email} tone="neutral" icon="mail-outline" />
            </View>
          </View>
        </View>

        <View style={{ gap: spacing.lg, marginTop: spacing.lg }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Display name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Nama kamu"
              placeholderTextColor={colors.faint}
              style={styles.input}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              value={handle}
              onChangeText={setHandle}
              placeholder="@username"
              placeholderTextColor={colors.faint}
              autoCapitalize="none"
              style={[styles.input, styles.mono]}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Ceritakan cara belajarmu"
              placeholderTextColor={colors.faint}
              multiline
              style={[styles.input, styles.textarea]}
            />
          </View>

          <View style={{ gap: spacing.sm }}>
            <Text style={styles.label}>Karakter avatar</Text>
            <View style={styles.genderRow}>
              {(
                [
                  { value: 'male', label: 'Cowok' },
                  { value: 'female', label: 'Cewek' },
                ] as const
              ).map((option) => (
                <Chip
                  key={option.value}
                  label={option.label}
                  active={gender === option.value}
                  onPress={() => setGender(option.value)}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: spacing.sm }}>
            <Text style={styles.label}>Gaya belajar</Text>
            <Text style={styles.hint}>
              Dipakai AI untuk mencocokkan partner dan mengingatkan sesi.
            </Text>
            <View style={styles.chips}>
              {LEARNING_STYLE_OPTIONS.map((option) => (
                <Chip
                  key={option.id}
                  label={option.label}
                  active={learningStyles.includes(option.id)}
                  onPress={() => toggleStyle(option.id)}
                />
              ))}
            </View>
          </View>

          <Button label="Simpan perubahan" icon="checkmark" onPress={handleSave} full />
        </View>
      </Card>

      <Card>
        <View style={styles.row}>
          <Ionicons name="logo-discord" size={20} color={colors.discord} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Standalone Study Hall</Text>
            <Text style={styles.rowText}>Voice room komunitas tiap minggu.</Text>
          </View>
        </View>
      </Card>

      <Pressable onPress={handleLogout} style={styles.logout}>
        <Ionicons name="log-out-outline" size={18} color={colors.red} />
        <Text style={styles.logoutText}>Keluar dari workspace</Text>
      </Pressable>

      <Text style={styles.version}>Standalone Mobile · v1.0.0</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  profileHandle: {
    marginTop: 1,
    fontSize: 12,
    color: colors.muted,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  hint: {
    fontSize: 11,
    color: colors.faint,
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
  mono: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  textarea: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  genderRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  rowText: {
    marginTop: 1,
    fontSize: 11,
    color: colors.muted,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.redSoft,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.red,
  },
  version: {
    textAlign: 'center',
    fontSize: 10,
    color: colors.faint,
  },
});

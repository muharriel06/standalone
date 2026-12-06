import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { DEFAULT_USER } from '@/lib/models';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

export default function LoginScreen() {
  const { user, signIn } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  const handleSignIn = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Nama minimal 2 karakter.');
      return;
    }
    setError(null);
    const handle = `@${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16) || 'learner'}`;
    signIn({
      ...DEFAULT_USER,
      name: trimmed,
      handle,
      email: email.trim() || `${handle.replace('@', '')}@standalone.com`,
    });
    router.replace('/(tabs)/dashboard');
  };

  const useDemo = () => {
    setName(DEFAULT_USER.name);
    setEmail(DEFAULT_USER.email);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>s</Text>
            </View>
            <Text style={styles.brandText}>standalone.</Text>
          </View>

          <View style={styles.hero}>
            <Text style={styles.heroTitle}>Belajar bareng, konsisten tiap minggu.</Text>
            <Text style={styles.heroSubtitle}>
              Kelas komunitas, study partner, dan jadwal belajar dalam satu workspace.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Masuk ke workspace</Text>
            <Text style={styles.cardSubtitle}>Akunmu tersimpan lokal di perangkat ini.</Text>

            <View style={{ gap: spacing.lg, marginTop: spacing.lg }}>
              <View style={{ gap: 6 }}>
                <Text style={styles.label}>Nama</Text>
                <TextInput
                  value={name}
                  onChangeText={(value) => {
                    setName(value);
                    if (error) setError(null);
                  }}
                  placeholder="Nama kamu"
                  placeholderTextColor={colors.faint}
                  autoCapitalize="words"
                  style={styles.input}
                  returnKeyType="next"
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={styles.label}>Email (opsional)</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="kamu@email.com"
                  placeholderTextColor={colors.faint}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                  returnKeyType="done"
                  onSubmitEditing={handleSignIn}
                />
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Button label="Masuk ke workspace" onPress={handleSignIn} full icon="arrow-forward" />

              <Pressable onPress={useDemo} style={styles.demo}>
                <Ionicons name="sparkles" size={14} color={colors.muted} />
                <Text style={styles.demoText}>Pakai akun demo (Muhe)</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.features}>
            {[
              { icon: 'school-outline' as const, label: '5 course aktif' },
              { icon: 'people-outline' as const, label: '8 study partner' },
              { icon: 'calendar-outline' as const, label: 'Jadwal mingguan' },
            ].map((item) => (
              <View key={item.label} style={styles.feature}>
                <Ionicons name={item.icon} size={16} color={colors.muted} />
                <Text style={styles.featureText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    minHeight: '100%',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    marginTop: -2,
  },
  brandText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  hero: {
    marginTop: spacing.xxl,
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  heroTitle: {
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '800',
    letterSpacing: -1.2,
    color: colors.ink,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadow.card,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    marginTop: 4,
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
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 11,
    fontSize: 15,
    color: colors.ink,
  },
  error: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.red,
  },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  demoText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  features: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.xxl,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
});

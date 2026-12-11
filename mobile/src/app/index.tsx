import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/lib/store';
import { radius } from '@/lib/theme';

const LOGO = require('../../assets/images/logo-full.png');
const MARK = require('../../assets/images/logo-mark.png');

const PARALLAX_SKY =
  'https://cdn.21st.dev/assets/mirror/a4/a43f4eae3459c461345ee676f12d6e1ddca65e8a5279a5af00d475b17ff83aea.webp';
const PARALLAX_MOUNTAINS =
  'https://cdn.21st.dev/assets/mirror/50/50ca6a0d36d2780bfcb469d6db7eaec0be7e0d2961ba69a63d2a1473b040338d.webp';
const PARALLAX_RIDGE =
  'https://cdn.21st.dev/assets/mirror/e1/e1c8137b5f971c3b3ec1a0f9e79b9c17018767005f844a10082b890472afecfb.webp';

const FIVE_FOUNDATIONS = [
  {
    step: '01',
    name: 'Learn',
    description:
      'Menjelajahi kursus dan topik yang ingin kamu kuasai, dari bahasa hingga skill kreatif.',
  },
  {
    step: '02',
    name: 'Match',
    description:
      'Menemukan study partner dengan minat dan lokasi yang sama lewat pencarian topik.',
  },
  {
    step: '03',
    name: 'Schedule',
    description:
      'Mengatur sesi belajar bersama—online atau offline—agar tetap konsisten tiap minggu.',
  },
  {
    step: '04',
    name: 'Connect',
    description:
      'Berdiskusi, bertukar progres, dan saling menjaga semangat dengan partner belajarmu.',
  },
  {
    step: '05',
    name: 'Grow',
    description:
      'Melacak jam belajar, menyelesaikan kursus, dan merayakan kemajuan dari waktu ke waktu.',
  },
] as const;

export default function LandingScreen() {
  const { user, signInDemo } = useStore();
  const [busy, setBusy] = useState(false);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [scrollY] = useState(() => new Animated.Value(0));

  if (user) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  const startDemo = async () => {
    setBusy(true);
    await signInDemo();
    setBusy(false);
    router.replace('/(tabs)/dashboard');
  };

  const heroHeight = Math.max(height, 640);
  const titleSize = Math.min(Math.max(width * 0.13, 44), 88);

  const skyTranslate = scrollY.interpolate({
    inputRange: [0, heroHeight],
    outputRange: [0, heroHeight * 0.35],
    extrapolate: 'clamp',
  });
  const mountainTranslate = scrollY.interpolate({
    inputRange: [0, heroHeight],
    outputRange: [0, heroHeight * 0.25],
    extrapolate: 'clamp',
  });
  const titleTranslate = scrollY.interpolate({
    inputRange: [0, heroHeight],
    outputRange: [0, heroHeight * 0.18],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
        style={styles.scroll}
      >
        <View style={[styles.hero, { height: heroHeight }]}>
          <Animated.Image
            source={{ uri: PARALLAX_SKY }}
            resizeMode="cover"
            style={[styles.layerImg, { transform: [{ translateY: skyTranslate }] }]}
          />
          <Animated.Image
            source={{ uri: PARALLAX_MOUNTAINS }}
            resizeMode="cover"
            style={[styles.layerImg, { transform: [{ translateY: mountainTranslate }] }]}
          />

          <Animated.View
            pointerEvents="none"
            style={[styles.titleLayer, { transform: [{ translateY: titleTranslate }] }]}
          >
            <Text style={[styles.heroTitle, { fontSize: titleSize, lineHeight: titleSize * 0.94 }]}>
              standalone
            </Text>
          </Animated.View>

          <Image source={{ uri: PARALLAX_RIDGE }} resizeMode="cover" style={styles.layerImg} />

          <LinearGradient
            colors={['rgba(0,0,0,0)', '#000000']}
            locations={[0, 0.82]}
            style={styles.heroFade}
            pointerEvents="none"
          />

          <View style={[styles.headerRow, { top: Math.max(insets.top + 12, 20) }]}>
            <Image
              source={LOGO}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Standalone"
            />
            <Pressable
              onPress={() => router.push('/login')}
              style={({ pressed }) => [styles.loginPill, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Login"
              hitSlop={8}
            >
              <Text style={styles.loginText}>LOGIN</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.contentSection}>
          <View style={styles.emblem}>
            <Image source={MARK} style={styles.emblemImg} resizeMode="contain" />
          </View>

          <Text style={styles.eyebrow}>THE STANDALONE WAY</Text>

          <Text style={styles.quote}>
            &ldquo;Learning is better together. Find your people. Show up, grow, and keep
            going.&rdquo;
          </Text>

          <Text style={styles.description}>
            <Text style={styles.descriptionStrong}>Standalone</Text> is more than a course platform.
            It is a space to find the right study partners, schedule regular sessions, and keep your
            progress consistent — from the topics you learn to the people you grow with.
          </Text>

          <View style={styles.foundations}>
            {FIVE_FOUNDATIONS.map((item) => (
              <View key={item.step} style={styles.card}>
                <Text style={styles.cardStep}>{item.step}</Text>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardBody}>{item.description}</Text>
              </View>
            ))}
          </View>

          <View style={styles.ctaWrap}>
            <Pressable
              onPress={() => router.push('/login')}
              style={({ pressed }) => [styles.primaryCta, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryCtaText}>LOGIN &amp; FIND YOUR PARTNERS</Text>
              <Ionicons name="arrow-forward" size={16} color="#000000" />
            </Pressable>

            <Pressable
              onPress={startDemo}
              disabled={busy}
              style={({ pressed }) => [
                styles.demoCta,
                (pressed || busy) && styles.pressed,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.demoCtaText}>
                {busy ? 'Menyiapkan...' : 'Coba mode demo'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © {new Date().getFullYear()} Standalone · Crafted{' '}
            <Text style={styles.footerStrong}>by muhe</Text>
          </Text>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#000000',
  },
  pressed: {
    opacity: 0.85,
  },
  hero: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  layerImg: {
    position: 'absolute',
    top: '-10%',
    left: 0,
    right: 0,
    width: '100%',
    height: '115%',
  },
  titleLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  heroTitle: {
    color: '#ffffff',
    fontWeight: '900',
    letterSpacing: -2,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 12 },
    textShadowRadius: 32,
  },
  heroFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '24%',
  },
  headerRow: {
    position: 'absolute',
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 50,
  },
  logo: {
    width: 72,
    height: 44,
  },
  loginPill: {
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  loginText: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  contentSection: {
    backgroundColor: '#000000',
    paddingHorizontal: 20,
    paddingVertical: 56,
    alignItems: 'center',
  },
  emblem: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  emblemImg: {
    width: 32,
    height: 32,
  },
  eyebrow: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    letterSpacing: 2.8,
    textTransform: 'uppercase',
    color: '#a1a1aa',
    textAlign: 'center',
  },
  quote: {
    marginTop: 16,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '600',
    letterSpacing: -0.7,
    color: '#ffffff',
    textAlign: 'center',
  },
  description: {
    marginTop: 16,
    fontSize: 14,
    lineHeight: 22,
    color: '#a1a1aa',
    textAlign: 'center',
  },
  descriptionStrong: {
    color: '#ffffff',
  },
  foundations: {
    marginTop: 36,
    width: '100%',
    gap: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(9,9,11,0.9)',
    padding: 16,
  },
  cardStep: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: '#71717a',
  },
  cardTitle: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  cardBody: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 19,
    color: '#a1a1aa',
  },
  ctaWrap: {
    marginTop: 32,
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  primaryCta: {
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: '#ffffff',
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryCtaText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: '#000000',
  },
  demoCta: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  demoCtaText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: '#d4d4d8',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#000000',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    color: 'rgba(255,255,255,0.56)',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  footerStrong: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

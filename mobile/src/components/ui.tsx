import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, G, Path, Rect, SvgXml, Text as SvgText } from 'react-native-svg';

import {
  AVATAR_BACKDROPS,
  KNOWN_AVATAR_SVGS,
  POOL_AVATAR_SVGS,
} from '@/data/avatars';
import type { CourseIconId, WeeklyHour } from '@/data/study-seed';
import { displayNameFor } from '@/lib/helpers';
import { colors, radius, shadow, spacing } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function Card({
  children,
  style,
  padded = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}) {
  return (
    <View style={[styles.card, padded && { padding: spacing.lg }, style]}>{children}</View>
  );
}

export function Avatar({
  name,
  size = 44,
  square,
  shape,
}: {
  name: string;
  size?: number;
  square?: boolean;
  shape?: 'square' | 'circle';
}) {
  const resolvedShape = shape ?? (square === false ? 'circle' : 'square');
  const key = name.trim();
  const hash = hashSeed(key || 'standalone');
  const xml = KNOWN_AVATAR_SVGS[key] ?? POOL_AVATAR_SVGS[hash % POOL_AVATAR_SVGS.length];
  const backdrop = AVATAR_BACKDROPS[hash % AVATAR_BACKDROPS.length];

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: resolvedShape === 'circle' ? size / 2 : 14,
        backgroundColor: backdrop,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
}

export function AvatarStack({
  userIds,
  extra = 0,
  size = 28,
}: {
  userIds: string[];
  extra?: number;
  size?: number;
}) {
  const shown = userIds.slice(0, 4);
  return (
    <View style={styles.avatarStackRow}>
      <View style={styles.avatarStackList}>
        {shown.map((userId, index) => (
          <View
            key={`${userId}-${index}`}
            style={[
              styles.avatarStackItem,
              {
                marginLeft: index === 0 ? 0 : -8,
                borderRadius: size / 2 + 2,
              },
            ]}
          >
            <Avatar name={displayNameFor(userId)} size={size} shape="circle" />
          </View>
        ))}
      </View>
      {extra > 0 ? <Text style={styles.avatarStackExtra}>+{extra}</Text> : null}
    </View>
  );
}

function FigmaGlyph() {
  return (
    <Svg viewBox="0 0 24 24" width={24} height={24}>
      <Path d="M8 3h4v6H8a3 3 0 0 1 0-6Z" fill="#F24E1E" />
      <Path d="M12 3h4a3 3 0 0 1 0 6h-4V3Z" fill="#FF7262" />
      <Path d="M8 9h4v6H8a3 3 0 0 1 0-6Z" fill="#A259FF" />
      <Circle cx="15" cy="12" r="3" fill="#1ABCFE" />
      <Path d="M8 15h4v3a3 3 0 1 1-4-3Z" fill="#0ACF83" />
    </Svg>
  );
}

export function CourseIcon({ icon, size = 44 }: { icon: CourseIconId; size?: number }) {
  const boxStyle = {
    width: size,
    height: size,
    borderRadius: 13,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  switch (icon) {
    case 'figma':
      return (
        <View style={[boxStyle, { backgroundColor: '#f4f4f5' }]}>
          <FigmaGlyph />
        </View>
      );
    case 'camera':
      return (
        <View style={[boxStyle, { backgroundColor: '#f1f1f2' }]}>
          <Ionicons name="aperture-outline" size={24} color="#111111" />
        </View>
      );
    case 'instagram':
      return (
        <LinearGradient
          colors={['#feda75', '#d62976', '#4f5bd5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={boxStyle}
        >
          <Ionicons name="logo-instagram" size={23} color="#ffffff" />
        </LinearGradient>
      );
    case 'pencil':
      return (
        <View style={[boxStyle, { backgroundColor: '#f1f1f2' }]}>
          <Ionicons name="pencil-outline" size={20} color="#111111" />
        </View>
      );
    case 'photoshop':
      return (
        <View style={[boxStyle, { backgroundColor: '#001e36' }]}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#31a8ff' }}>Ps</Text>
        </View>
      );
    case 'spanish':
    default:
      return (
        <View
          style={[
            boxStyle,
            { backgroundColor: '#ffffff', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
          ]}
        >
          <Text style={{ fontSize: 20 }}>🇪🇸</Text>
        </View>
      );
  }
}

export const CourseGlyph = CourseIcon;

export function ProgressRing({ value }: { value: number }) {
  const r = 13;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <View style={styles.ringWrap}>
      <Svg viewBox="0 0 32 32" width={36} height={36} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx="16" cy="16" r={r} fill="none" stroke="#ececec" strokeWidth="3" />
        <Circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke="#111111"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
        />
      </Svg>
      <Text style={styles.ringText}>{clamped}%</Text>
    </View>
  );
}

export function PremiumArt() {
  return (
    <Svg viewBox="0 0 140 110" width={116} height={90} fill="none">
      <Path
        d="M20 86C40 75 56 78 70 87C84 78 100 75 120 86L118 97C100 88 86 90 70 99C54 90 40 88 22 97Z"
        fill="#fff"
        stroke="#111"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path d="M70 87V99" stroke="#111" strokeWidth="2" />
      <Path d="M31 88C45 82 56 84 63 89" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" />
      <Path
        d="M50 71C38 69 34 55 44 49C42 37 56 29 66 35C72 25 88 27 90 39C102 39 106 53 97 61C104 71 94 81 82 77C76 85 60 83 56 75Z"
        fill="#f7c6d9"
        stroke="#111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Path
        d="M56 53C60 49 64 53 60 57M74 45C78 41 82 45 78 49M82 61C86 57 90 61 86 65"
        stroke="#111"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <Path d="M112 32l3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" fill="#fff" stroke="#111" strokeWidth="1.5" />
      <Path d="M27 40l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#fff" stroke="#111" strokeWidth="1.4" />
    </Svg>
  );
}

function smoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function LineChart({ data }: { data: WeeklyHour[] }) {
  const x0 = 48;
  const x1 = 492;
  const yBottom = 168;
  const yTop = 34;
  const step = data.length > 1 ? (x1 - x0) / (data.length - 1) : 0;
  const points = data.map((item, index) => ({
    x: x0 + index * step,
    y: yBottom - (Math.min(item.value, 5) / 5) * (yBottom - yTop),
    label: item.label,
    day: item.day,
  }));
  const path = smoothPath(points);

  return (
    <View style={{ marginTop: 8, width: '100%', aspectRatio: 520 / 210 }}>
      <Svg viewBox="0 0 520 210" width="100%" height="100%">
        {[0, 1, 2, 3, 4, 5].map((tick) => {
          const y = yBottom - (tick / 5) * (yBottom - yTop);
          return (
            <SvgText key={tick} x="4" y={y + 3} fontSize="10" fill="#a1a1aa">
              {tick}
            </SvgText>
          );
        })}
        <Path
          d={path}
          fill="none"
          stroke="#18181b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((point) => {
          const width = point.label.length * 7.2 + 16;
          return (
            <G key={point.day}>
              <Circle cx={point.x} cy={point.y} r="6" fill="#ffffff" />
              <Circle cx={point.x} cy={point.y} r="3.6" fill="#18181b" />
              <Rect
                x={point.x - width / 2}
                y={point.y - 29}
                width={width}
                height="18"
                rx="9"
                fill="#ffffff"
                stroke="#ececec"
                strokeWidth="1"
              />
              <SvgText
                x={point.x}
                y={point.y - 17}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#18181b"
              >
                {point.label}
              </SvgText>
              <SvgText x={point.x} y="198" textAnchor="middle" fontSize="10" fill="#a1a1aa">
                {point.day}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

type Tone = 'neutral' | 'blue' | 'green' | 'amber' | 'red' | 'dark' | 'outline';

const TONE: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: colors.lineSoft, fg: colors.sub },
  blue: { bg: colors.blueSoft, fg: colors.blue },
  green: { bg: colors.greenSoft, fg: colors.green },
  amber: { bg: colors.amberSoft, fg: colors.amber },
  red: { bg: colors.redSoft, fg: colors.red },
  dark: { bg: colors.dark, fg: '#fff' },
  outline: { bg: 'transparent', fg: colors.sub },
};

export function Pill({
  label,
  tone = 'neutral',
  icon,
  mono = false,
}: {
  label: string;
  tone?: Tone;
  icon?: IconName;
  mono?: boolean;
}) {
  const t = TONE[tone];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: t.bg },
        tone === 'outline' && { borderWidth: 1, borderColor: colors.line },
      ]}
    >
      {icon ? <Ionicons name={icon} size={11} color={t.fg} /> : null}
      <Text
        style={[
          { color: t.fg, fontSize: mono ? 9 : 11, fontWeight: '600' },
          mono && {
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function SectionHeading({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

type ButtonVariant = 'dark' | 'blue' | 'light' | 'ghost' | 'danger' | 'discord';

const BUTTON: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
  dark: { bg: colors.ink, fg: '#fff' },
  blue: { bg: colors.blue, fg: '#fff' },
  discord: { bg: colors.discord, fg: '#fff' },
  light: { bg: colors.card, fg: colors.ink, border: colors.line },
  ghost: { bg: 'transparent', fg: colors.sub },
  danger: { bg: '#fff', fg: '#dc2626', border: '#fecaca' },
};

export function Button({
  label,
  onPress,
  variant = 'dark',
  icon,
  disabled = false,
  full = false,
  small = false,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  full?: boolean;
  small?: boolean;
}) {
  const meta = BUTTON[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: meta.bg,
          borderColor: meta.border ?? 'transparent',
          borderWidth: meta.border ? 1 : 0,
          opacity: disabled ? 0.45 : pressed ? 0.82 : 1,
          alignSelf: full ? 'stretch' : 'flex-start',
          paddingVertical: small ? 9 : 11,
          paddingHorizontal: small ? 14 : 18,
        },
      ]}
    >
      {icon ? <Ionicons name={icon} size={small ? 14 : 16} color={meta.fg} /> : null}
      <Text style={{ color: meta.fg, fontSize: small ? 11 : 13, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, height = 6 }: { value: number; height?: number }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: colors.line, overflow: 'hidden' }}>
      <View
        style={{ width: `${pct * 100}%`, height, borderRadius: height, backgroundColor: colors.ink }}
      />
    </View>
  );
}

export function Stars({
  value,
  size = 14,
  showValue = false,
  count,
}: {
  value: number;
  size?: number;
  showValue?: boolean;
  count?: number;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Ionicons
          key={n}
          name={n <= Math.round(value) ? 'star' : 'star-outline'}
          size={size}
          color="#f59e0b"
        />
      ))}
      {showValue ? (
        <Text style={{ marginLeft: 4, fontSize: 12, fontWeight: '600', color: colors.sub }}>
          {value.toFixed(1)}
          {typeof count === 'number' ? ` (${count})` : ''}
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  message,
  action,
}: {
  icon?: IconName;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={24} color={colors.muted} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      {action ? <View style={{ marginTop: spacing.md }}>{action}</View> : null}
    </View>
  );
}

export function ModalShell({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.modalOverlay} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={10} style={styles.sheetClose}>
              <Ionicons name="close" size={18} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: spacing.xl }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? colors.ink : colors.card,
          borderColor: active ? colors.ink : colors.line,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text style={{ color: active ? '#fff' : colors.sub, fontSize: 11, fontWeight: '500' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

export function useRating(initial = 0) {
  return useState(initial);
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  avatarStackRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarStackList: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarStackItem: {
    borderWidth: 2,
    borderColor: '#ffffff',
    backgroundColor: '#ffffff',
  },
  avatarStackExtra: {
    marginLeft: 6,
    fontSize: 10,
    fontWeight: '500',
    color: colors.faint,
  },
  ringWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringText: {
    position: 'absolute',
    fontSize: 8,
    fontWeight: '600',
    color: colors.ink,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    marginTop: 2,
    fontSize: 11,
    color: colors.faint,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.pill,
  },
  empty: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.lineSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'center',
  },
  emptyMessage: {
    marginTop: 4,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
    marginBottom: spacing.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  sheetClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.lineSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.muted,
  },
});

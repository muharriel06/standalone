import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs, useSegments } from 'expo-router';
import { View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar } from '@/components/top-bar';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

export const unstable_settings = {
  initialRouteName: 'dashboard',
};

const TAB_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  courses: 'Courses',
  partners: 'Study partners',
  messages: 'Messages',
  schedule: 'Schedule',
  settings: 'Settings',
};

type TabIconProps = { focused: boolean; color: ColorValue; size: number };

function tabIcon(
  on: keyof typeof Ionicons.glyphMap,
  off: keyof typeof Ionicons.glyphMap,
  badge?: boolean
) {
  const TabIcon = ({ focused, color, size }: TabIconProps) => (
    <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={focused ? on : off} size={Math.min(size, 21)} color={color as string} />
      {badge ? (
        <View
          style={{
            position: 'absolute',
            right: -3,
            top: -1,
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: colors.red,
          }}
        />
      ) : null}
    </View>
  );
  TabIcon.displayName = 'TabIcon';
  return TabIcon;
}

export default function TabsLayout() {
  const { user, ready, sessions } = useStore();
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const current = segments[segments.length - 1];
  const title = TAB_TITLES[current] ?? 'Dashboard';
  const hasUpcoming = sessions.length > 0;

  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title={title} />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#ffffff',
          tabBarInactiveTintColor: 'rgba(255,255,255,0.55)',
          tabBarActiveBackgroundColor: 'rgba(255,255,255,0.12)',
          tabBarHideOnKeyboard: true,
          tabBarLabelStyle: {
            fontSize: 9,
            lineHeight: 12,
            fontWeight: '600',
            marginTop: 3,
          },
          tabBarIconStyle: { height: 24, width: 28, marginTop: 0, marginBottom: 0 },
          tabBarStyle: {
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: Math.max(insets.bottom, 12),
            height: 68,
            borderRadius: 24,
            backgroundColor: colors.dark,
            borderTopWidth: 0,
            paddingTop: 9,
            paddingBottom: 9,
            paddingHorizontal: 6,
            elevation: 0,
            shadowColor: '#000',
            shadowOpacity: 0.35,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 12 },
          },
          tabBarItemStyle: { borderRadius: 16, marginHorizontal: 1 },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{ title: 'Home', tabBarIcon: tabIcon('home', 'home-outline') }}
        />
        <Tabs.Screen
          name="courses"
          options={{ title: 'Courses', tabBarIcon: tabIcon('school', 'school-outline') }}
        />
        <Tabs.Screen
          name="partners"
          options={{ title: 'Partners', tabBarIcon: tabIcon('people', 'people-outline') }}
        />
        <Tabs.Screen
          name="messages"
          options={{ title: 'Messages', tabBarIcon: tabIcon('mail', 'mail-outline') }}
        />
        <Tabs.Screen
          name="schedule"
          options={{
            title: 'Schedule',
            tabBarIcon: tabIcon('calendar', 'calendar-outline', hasUpcoming),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{ title: 'Settings', tabBarIcon: tabIcon('settings', 'settings-outline') }}
        />
      </Tabs>
    </View>
  );
}

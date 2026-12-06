import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

export const unstable_settings = {
  initialRouteName: 'dashboard',
};

type TabIconProps = { focused: boolean; color: ColorValue; size: number };

function tabIcon(on: keyof typeof Ionicons.glyphMap, off: keyof typeof Ionicons.glyphMap) {
  return ({ focused, color, size }: TabIconProps) => (
    <Ionicons name={focused ? on : off} size={Math.min(size, 23)} color={color as string} />
  );
}

export default function TabsLayout() {
  const { user, ready } = useStore();
  const insets = useSafeAreaInsets();

  if (!ready) return null;
  if (!user) return <Redirect href="/" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.5)',
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: { fontSize: 8.5, fontWeight: '600', marginTop: 2 },
        tabBarStyle: {
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: Math.max(insets.bottom, 10),
          height: 62,
          borderRadius: 22,
          backgroundColor: colors.dark,
          borderTopWidth: 0,
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 0,
          shadowColor: '#000',
          shadowOpacity: 0.24,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 10 },
        },
        tabBarItemStyle: { borderRadius: 16 },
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
        name="schedule"
        options={{ title: 'Schedule', tabBarIcon: tabIcon('calendar', 'calendar-outline') }}
      />
      <Tabs.Screen
        name="messages"
        options={{ title: 'Chat', tabBarIcon: tabIcon('chatbubbles', 'chatbubbles-outline') }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: tabIcon('settings', 'settings-outline') }}
      />
    </Tabs>
  );
}

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // WARNA
        tabBarActiveTintColor: theme.tint,
        tabBarInactiveTintColor: '#9CA3AF',
        
        // STYLE LABEL
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: -2,
        },
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={focused ? 26 : 22}
              name="house.fill"
              color={color}
            />
          ),
        }}
      />

      {/* TUGAS */}
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tugas',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={focused ? 26 : 22}
              name="checklist"
              color={color}
            />
          ),
        }}
      />

      {/* KHS */}
      <Tabs.Screen
        name="KhsScreen"
        options={{
          title: 'KHS',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={focused ? 26 : 22}
              name="book.fill"
              color={color}
            />
          ),
        }}
      />

      {/* NOTIF */}
      <Tabs.Screen
        name="NotificatinScreen"
        options={{
          title: 'Notif',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={focused ? 26 : 22}
              name="bell.fill"
              color={color}
            />
          ),
        }}
      />

      {/* FCM */}
      <Tabs.Screen
        name="FcmScreen"
        options={{
          title: 'FCM',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={focused ? 26 : 22}
              name="paperplane.fill"
              color={color}
            />
          ),
        }}
      />

      {/* PROFILE */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
        }}
      />

      <Tabs.Screen
        name="form"
        options={{
          title: 'form',
        }}
      />

      <Tabs.Screen
        name="post"
        options={{
          title: 'post',
        }}
      />

      <Tabs.Screen
        name="about"
        options={{
          title: 'about',
        }}
      />
    </Tabs>
  );
}

import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { useMemo } from 'react';
import { useAuthStore } from '@/store/auth';
import { flattenProducts, usePantryStore } from '@/store/pantry';
import { expiryStatus, isUrgent } from '@/lib/expiry';
import { usePalette } from '@/hooks/usePalette';

export default function TabsLayout() {
  const user = useAuthStore((s) => s.user);
  const palette = usePalette();
  const productsByContainer = usePantryStore((s) => s.productsByContainer);

  const urgentCount = useMemo(() => {
    return flattenProducts(productsByContainer).filter(
      (p) => p.status === 'active' && isUrgent(expiryStatus(p.expiryDate)),
    ).length;
  }, [productsByContainer]);

  if (!user) return <Redirect href="/(auth)/sign-in" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Pantry',
          tabBarIcon: ({ color, size }) => <Ionicons name="grid" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="urgent"
        options={{
          title: 'Urgent',
          tabBarBadge: urgentCount > 0 ? urgentCount : undefined,
          tabBarBadgeStyle: { backgroundColor: palette.urgent },
          tabBarIcon: ({ color, size }) => <Ionicons name="alert-circle" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}

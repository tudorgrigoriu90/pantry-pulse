import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuthStore } from '@/store/auth';
import { startPantry, stopPantry } from '@/store/pantry';

export default function RootLayout() {
  const user = useAuthStore((s) => s.user);

  // Live-sync the pantry whenever the signed-in user changes.
  useEffect(() => {
    if (user) startPantry(user.uid);
    else stopPantry();
  }, [user]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="container/[id]"
          options={{ headerShown: true, headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="container/new"
          options={{ presentation: 'modal', headerShown: true, title: 'New cabinet' }}
        />
        <Stack.Screen
          name="product/add"
          options={{ presentation: 'modal', headerShown: true, title: 'Add product' }}
        />
        <Stack.Screen
          name="product/[id]"
          options={{ headerShown: true, title: 'Edit product' }}
        />
        <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

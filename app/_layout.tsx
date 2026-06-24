import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { appQueryClient } from '@/lib/supabase/queryClient';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { useAuthStore } from '@/store/authStore';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { registerForPushNotifications } from '@/lib/notifications';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

const queryClient = appQueryClient;

export default function RootLayout() {
  const initialize = useAuthStore((s) => s.initialize);
  const initSub = useSubscriptionStore((s) => s.initialize);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    Promise.all([initialize(), initSub()]).then(() => {
      SplashScreen.hideAsync();
      registerForPushNotifications();
    });
  }, []);

  if (isLoading) return null;

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0A0A0B' } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="check-in" options={{ presentation: 'modal' }} />
          <Stack.Screen name="plan-week" />
          <Stack.Screen name="join-crew" />
          <Stack.Screen name="create-crew" />
          <Stack.Screen name="invite-crew" />
          <Stack.Screen name="crew-settings" />
          <Stack.Screen name="session-details" />
          <Stack.Screen name="daily-agenda" />
          <Stack.Screen name="race-partners" />
          <Stack.Screen name="accept-invite" />
          <Stack.Screen name="join" />
          <Stack.Screen name="weekly-review" />
          <Stack.Screen name="workout-detail" />
          <Stack.Screen name="partner-profile" />
          <Stack.Screen name="race-settings" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
          <Stack.Screen name="paywall-success" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="crew-plan" />
          <Stack.Screen name="invite-someone" />
          <Stack.Screen name="accountability-invite" />
          <Stack.Screen name="accountability-inbox" />
          <Stack.Screen name="accountability-support" />
          <Stack.Screen name="accept-accountability" />
          <Stack.Screen name="accountability" />
          <Stack.Screen name="year-in-motion" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="create-crew-from-solo" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="training-standards" />
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

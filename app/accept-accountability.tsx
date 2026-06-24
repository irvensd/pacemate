import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function AcceptAccountabilityScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const acceptAccountabilityInviteByToken = useAuthStore((s) => s.acceptAccountabilityInviteByToken);
  const setPendingAccountabilityToken = useAuthStore((s) => s.setPendingAccountabilityToken);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated && token) {
      setPendingAccountabilityToken(token);
      router.replace('/(auth)/welcome');
    }
  }, [isAuthenticated, token, router, setPendingAccountabilityToken]);

  const accept = async () => {
    if (!token) return;
    const result = await acceptAccountabilityInviteByToken(token);
    if (result.success) {
      router.replace('/(tabs)/home');
    } else {
      setError(result.error ?? 'Could not accept invite');
    }
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Accountability Invite" showBack />

      <Text className="text-body text-text-secondary px-4 mb-6">
        Accept to stay accountable for a shared workout session.
      </Text>

      {error ? <Text className="text-body text-danger mb-4 px-4">{error}</Text> : null}

      <View className="px-4">
        <Button title="Accept Invite" onPress={accept} disabled={!!error || !token} />
        <Button title="Not now" variant="ghost" onPress={() => router.replace('/(tabs)/home')} className="mt-2" />
      </View>
    </ScreenContainer>
  );
}

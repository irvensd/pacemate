import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function AcceptInviteScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const joinCrewByToken = useAuthStore((s) => s.joinCrewByToken);
  const setPendingInviteToken = useAuthStore((s) => s.setPendingInviteToken);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated && token) {
      setPendingInviteToken(token);
      router.replace('/(auth)/welcome');
    }
  }, [isAuthenticated, token, router, setPendingInviteToken]);

  const join = async () => {
    if (!token) return;
    const result = await joinCrewByToken(token);
    if (result.success) router.replace('/(tabs)/team');
    else setError(result.error ?? 'Could not join');
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Join Crew" showBack />

      <Text className="text-body text-text-secondary px-4 mb-6">
        Accept this invite to join your crew and train together.
      </Text>

      {error ? <Text className="text-body text-danger mb-4 px-4">{error}</Text> : null}

      <View className="px-4">
        <Button title="Join Crew" onPress={join} disabled={!!error || !token} />
        <Button title="Not now" variant="ghost" onPress={() => router.replace('/(tabs)/home')} className="mt-2" />
      </View>
    </ScreenContainer>
  );
}

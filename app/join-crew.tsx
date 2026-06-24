import { useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function JoinCrewScreen() {
  const router = useRouter();
  const joinCrewByCode = useAuthStore((s) => s.joinCrewByCode);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const join = async () => {
    if (!code.trim()) {
      setError('Enter an invite code');
      return;
    }
    setLoading(true);
    setError('');
    const result = await joinCrewByCode(code.trim());
    setLoading(false);
    if (result.success) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const onboardingComplete = useAuthStore.getState().onboardingComplete;
      if (!onboardingComplete) {
        await useAuthStore.getState().completeOnboarding();
      }
      router.replace('/(tabs)/team');
    } else {
      setError(result.error ?? 'Could not join');
    }
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Join a Crew" subtitle="Enter your invite code" showBack />

      <Input
        label="Invite Code"
        placeholder="PACE-XXXX"
        value={code}
        onChangeText={setCode}
        autoCapitalize="characters"
      />

      {error ? <Text className="text-caption text-danger mb-3">{error}</Text> : null}

      <Button title="Join Crew" onPress={join} loading={loading} disabled={!code.trim()} />
    </ScreenContainer>
  );
}

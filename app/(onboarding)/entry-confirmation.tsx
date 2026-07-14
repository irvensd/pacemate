import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { SetupProgressBar } from '@/components/onboarding/SetupProgressBar';
import { useAuthStore } from '@/store/authStore';

export default function EntryConfirmationScreen() {
  const router = useRouter();
  const completeAccountOnboarding = useAuthStore((s) => s.completeAccountOnboarding);
  const startTrainingSetup = useAuthStore((s) => s.startTrainingSetup);
  const patchAccountOnboarding = useAuthStore((s) => s.patchAccountOnboarding);

  useEffect(() => {
    void patchAccountOnboarding({
      accountOnboardingStatus: 'goal_selected',
      accountOnboardingStep: 4,
    });
  }, []);

  const handleSetUpTraining = async () => {
    await startTrainingSetup();
    router.replace('/(onboarding)/event-setup');
  };

  const handleExplore = async () => {
    await completeAccountOnboarding();
    router.replace('/(tabs)/home');
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="You’re ready."
        subtitle="Build your first commitment now, or explore Veyrivo and finish later."
        showBack
        backFallback="/(onboarding)/training-goal"
      />
      <View className="flex-1 px-6">
        <SetupProgressBar step={4} totalSteps={4} variant="account" />
        <View className="flex-1" />
        <Button title="Set Up My Training" size="lg" onPress={handleSetUpTraining} className="mb-3" />
        <Button title="Explore Veyrivo" size="lg" variant="outline" onPress={handleExplore} />
        <Text className="text-caption text-text-tertiary text-center mt-4 mb-8">
          You can finish training setup anytime from Home.
        </Text>
      </View>
    </View>
  );
}

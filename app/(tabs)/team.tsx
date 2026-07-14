import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuthStore } from '@/store/authStore';

export default function TeamScreen() {
  const router = useRouter();
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);
  const trainingSetupStatus = useAuthStore((s) => s.trainingSetupStatus);
  const accountOnboardingStatus = useAuthStore((s) => s.accountOnboardingStatus);
  const needsSetup =
    !onboardingComplete &&
    accountOnboardingStatus === 'completed' &&
    trainingSetupStatus !== 'completed';

  return (
    <ScreenContainer>
      <ScreenHeader title="Crew" subtitle="Train together" large />
      <View className="flex-1 justify-center">
        <EmptyState
          title={needsSetup ? 'Finish setting up first' : 'No crew yet'}
          description={
            needsSetup
              ? 'Complete training setup, then you can add accountability and crew connections.'
              : 'Crew training and shared plans are coming in a future update. For now, focus on your solo plan.'
          }
          actionLabel={needsSetup ? 'Continue Setup' : undefined}
          onAction={needsSetup ? () => router.push('/(onboarding)/event-setup') : undefined}
        />
      </View>
    </ScreenContainer>
  );
}

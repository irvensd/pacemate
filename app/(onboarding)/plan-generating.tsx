import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { buildPlanInputFromOnboarding } from '@/lib/onboarding/buildPlanInput';
import { ONBOARDING_COPY } from '@/lib/onboarding/planCopy';
import { clearOnboardingProgress } from '@/lib/onboarding/onboardingProgress';

export default function PlanGeneratingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const onboardingSoloRace = useAuthStore((s) => s.onboardingSoloRace);
  const userId = useAuthStore((s) => s.userId);
  const completeGeneratedOnboarding = useAuthStore((s) => s.completeGeneratedOnboarding);
  const clearPendingRaceSetup = useAuthStore((s) => s.clearPendingRaceSetup);
  const setOnboardingPlanningMode = useAuthStore((s) => s.setOnboardingPlanningMode);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        setOnboardingPlanningMode('generated');
        const input = buildPlanInputFromOnboarding(onboardingSoloRace);
        await completeGeneratedOnboarding(input);
        if (userId) await clearOnboardingProgress(userId);
        clearPendingRaceSetup();
        if (!cancelled) {
          router.replace('/(onboarding)/week-1-ready');
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Plan generation failed');
        }
      }
    }

    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View
      className="flex-1 bg-background items-center justify-center px-6"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <ActivityIndicator size="large" color="#B8FF00" />
      <Text className="text-title-lg text-text-primary font-bold mt-6 mb-2 text-center">
        {ONBOARDING_COPY.planGenerating}
      </Text>
      <Text className="text-body text-text-secondary text-center">
        Matching your event, schedule, and starting point.
      </Text>
      {error ? (
        <Text className="text-caption text-danger mt-4 text-center">{error}</Text>
      ) : null}
    </View>
  );
}

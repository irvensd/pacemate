import { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { SetupProgressBar } from '@/components/onboarding/SetupProgressBar';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import { useAuthStore } from '@/store/authStore';
import type { EventCategory } from '@/types';

const GOALS: { value: EventCategory; title: string; description: string }[] = [
  {
    value: 'hybrid_race',
    title: 'Hybrid Race',
    description: 'Running, stations, and race preparation.',
  },
  {
    value: 'running_race',
    title: 'Running Race',
    description: '5K, 10K, half marathon, or marathon.',
  },
  {
    value: 'general_performance',
    title: 'General Fitness',
    description: 'Strength, conditioning, endurance, or consistency.',
  },
];

export default function TrainingGoalScreen() {
  const router = useRouter();
  const savedCategory = useAuthStore((s) => s.trainingCategory);
  const soloCategory = useAuthStore((s) => s.onboardingSoloRace.eventCategory);
  const setTrainingCategory = useAuthStore((s) => s.setTrainingCategory);
  const patchAccountOnboarding = useAuthStore((s) => s.patchAccountOnboarding);
  const [selected, setSelected] = useState<EventCategory | null>(
    savedCategory ?? soloCategory ?? null
  );

  useEffect(() => {
    void patchAccountOnboarding({
      accountOnboardingStatus: 'profile_completed',
      accountOnboardingStep: 3,
    });
  }, []);

  const handleContinue = async () => {
    if (!selected) return;
    await setTrainingCategory(selected);
    router.push('/(onboarding)/entry-confirmation');
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="What are you training for?"
        subtitle="Choose the experience Veyrivo should personalize first."
        showBack
        backFallback="/(onboarding)/profile"
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-6">
          <SetupProgressBar step={3} totalSteps={4} variant="account" />
          {GOALS.map((goal) => (
            <SelectableCard
              key={goal.value}
              title={goal.title}
              description={goal.description}
              selected={selected === goal.value}
              onPress={() => setSelected(goal.value)}
            />
          ))}
          <Button
            title="Continue"
            size="lg"
            onPress={handleContinue}
            disabled={!selected}
            className="mt-6"
          />
        </View>
      </ScrollView>
    </View>
  );
}

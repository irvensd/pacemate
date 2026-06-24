import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import type { OnboardingCrewChoice } from '@/types';

const OPTIONS: { title: string; subtitle: string; value: OnboardingCrewChoice }[] = [
  {
    title: 'Create a Crew',
    subtitle: 'Start a training group and invite friends',
    value: 'create',
  },
  {
    title: 'Join a Crew',
    subtitle: 'Use an invite code or link from a friend',
    value: 'join',
  },
];

export default function CrewChoiceScreen() {
  const router = useRouter();
  const setOnboardingCrew = useAuthStore((s) => s.setOnboardingCrew);
  const setOnboardingTrainingMode = useAuthStore((s) => s.setOnboardingTrainingMode);

  const select = (choice: OnboardingCrewChoice) => {
    setOnboardingTrainingMode('crew');
    setOnboardingCrew({ choice });
    if (choice === 'create') router.push('/(onboarding)/accountability-setup');
    else router.push('/join-crew');
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Set up your Crew" subtitle="Create or join a training group" showBack />
      <View className="px-4 pb-8">
        {OPTIONS.map((opt) => (
          <Pressable key={opt.value} onPress={() => select(opt.value)}>
            <Card className="mb-3 py-4">
              <Text className="text-title text-text-primary font-semibold mb-1">{opt.title}</Text>
              <Text className="text-body text-text-secondary">{opt.subtitle}</Text>
            </Card>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

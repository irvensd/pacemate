import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ChipSelect } from '@/components/ui/BottomSheet';
import { useAuthStore } from '@/store/authStore';
import { DAY_LABELS, type AccountabilityLevel } from '@/types';
import { cn } from '@/lib/utils';

const ACCOUNTABILITY = [
  { label: 'Gentle', value: 'gentle' },
  { label: 'Direct', value: 'direct' },
  { label: 'No excuses', value: 'no_excuses' },
];

export default function CommitmentsScreen() {
  const router = useRouter();
  const setOnboardingCommitment = useAuthStore((s) => s.setOnboardingCommitment);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const [plannedDays, setPlannedDays] = useState<number[]>([1, 2, 4, 6]);
  const [preferredTime, setPreferredTime] = useState('06:30');
  const [minSessions, setMinSessions] = useState('4');
  const [accountability, setAccountability] = useState<AccountabilityLevel>('direct');
  const [loading, setLoading] = useState(false);

  const toggleDay = (day: number) => {
    setPlannedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleFinish = async () => {
    setLoading(true);
    setOnboardingCommitment({
      plannedDays,
      preferredTrainingTime: preferredTime,
      weeklyMinimumSessions: parseInt(minSessions, 10) || 4,
      accountabilityLevel: accountability,
    });
    await completeOnboarding();
    setLoading(false);
    router.replace('/(tabs)/home');
  };

  return (
    <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled">
      <ScreenHeader
        title="Weekly commitments"
        subtitle="Step 4 of 4 — Set your training rhythm"
        showBack
      />
      <View className="px-4 pb-8">
        <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
          Planned Training Days
        </Text>
        <View className="flex-row justify-between mb-6">
          {DAY_LABELS.map((label, i) => (
            <Pressable
              key={label}
              onPress={() => toggleDay(i)}
              className={cn(
                'w-10 h-10 rounded-full items-center justify-center border',
                plannedDays.includes(i)
                  ? 'bg-accent-dim border-accent/40'
                  : 'bg-surface border-border'
              )}
            >
              <Text
                className={cn(
                  'text-caption font-semibold',
                  plannedDays.includes(i) ? 'text-accent' : 'text-text-tertiary'
                )}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Input
          label="Preferred Workout Time"
          placeholder="06:30"
          value={preferredTime}
          onChangeText={setPreferredTime}
        />
        <Input
          label="Weekly Minimum Sessions"
          placeholder="4"
          value={minSessions}
          onChangeText={setMinSessions}
          keyboardType="number-pad"
        />

        <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
          Accountability Level
        </Text>
        <ChipSelect
          options={ACCOUNTABILITY}
          selected={accountability}
          onSelect={(v) => setAccountability(v as AccountabilityLevel)}
        />

        <Button title="Enter Command Center" onPress={handleFinish} loading={loading} className="mt-8" />
      </View>
    </ScrollView>
  );
}

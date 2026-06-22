import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ChipSelect } from '@/components/ui/BottomSheet';
import { useAuthStore } from '@/store/authStore';
import type { RaceType, MainGoal } from '@/types';

const RACE_TYPES = [
  { label: 'Doubles', value: 'doubles' },
  { label: 'Relay', value: 'relay' },
  { label: 'Solo', value: 'solo' },
];

const GOALS = [
  { label: 'Finish strong', value: 'finish_strong' },
  { label: 'Improve performance', value: 'improve_performance' },
  { label: 'Podium / competitive', value: 'podium' },
  { label: 'Train consistently', value: 'train_consistently' },
  { label: 'Beat previous time', value: 'beat_previous_time' },
];

export default function RaceSetupScreen() {
  const router = useRouter();
  const setOnboardingRace = useAuthStore((s) => s.setOnboardingRace);
  const [eventName, setEventName] = useState('Miami Hybrid Doubles');
  const [raceType, setRaceType] = useState<RaceType>('doubles');
  const [raceDate, setRaceDate] = useState('2026-09-03');
  const [city, setCity] = useState('Miami');
  const [teamName, setTeamName] = useState('Pace Chasers');
  const [goalTime, setGoalTime] = useState('1:15:00');
  const [estimatedTime, setEstimatedTime] = useState('1:23:40');
  const [frequency, setFrequency] = useState('4');
  const [mainGoal, setMainGoal] = useState<MainGoal>('improve_performance');

  const handleContinue = () => {
    setOnboardingRace({
      eventName,
      raceType,
      raceDate,
      city,
      teamName,
      goalFinishTime: goalTime,
      currentEstimatedTime: estimatedTime,
      trainingFrequency: parseInt(frequency, 10) || 4,
      mainGoal,
    });
    router.push('/(onboarding)/partner-invite');
  };

  return (
    <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled">
      <ScreenHeader
        title="Race setup"
        subtitle="Step 2 of 4 — Configure your event"
        showBack
      />
      <View className="px-4 pb-8">
        <Input label="Event Name" placeholder="Miami Hybrid Doubles" value={eventName} onChangeText={setEventName} />

        <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
          Race Type
        </Text>
        <ChipSelect options={RACE_TYPES} selected={raceType} onSelect={(v) => setRaceType(v as RaceType)} />

        <Input label="Race Date" placeholder="2026-09-03" value={raceDate} onChangeText={setRaceDate} />
        <Input label="City" placeholder="Miami" value={city} onChangeText={setCity} />
        <Input label="Team Name" placeholder="Pace Chasers" value={teamName} onChangeText={setTeamName} />
        <Input label="Goal Finish Time" placeholder="1:15:00" value={goalTime} onChangeText={setGoalTime} />
        <Input label="Current Estimated Time" placeholder="1:23:40" value={estimatedTime} onChangeText={setEstimatedTime} />
        <Input
          label="Training Days Per Week"
          placeholder="4"
          value={frequency}
          onChangeText={setFrequency}
          keyboardType="number-pad"
        />

        <Text className="text-caption text-text-secondary mb-3 mt-2 font-medium uppercase tracking-wider">
          Main Goal
        </Text>
        <ChipSelect options={GOALS} selected={mainGoal} onSelect={(v) => setMainGoal(v as MainGoal)} />

        <Button title="Continue" onPress={handleContinue} className="mt-8" />
      </View>
    </ScrollView>
  );
}

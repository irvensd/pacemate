import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ChipSelect } from '@/components/ui/BottomSheet';
import { useAuthStore } from '@/store/authStore';
import { SHARED_GOAL_LABELS, type SharedGoalType } from '@/types';

const GOALS = Object.entries(SHARED_GOAL_LABELS).map(([value, label]) => ({ label, value }));

export default function CreateCrewScreen() {
  const router = useRouter();
  const createCrew = useAuthStore((s) => s.createCrew);
  const [name, setName] = useState('');
  const [raceName, setRaceName] = useState('');
  const [raceDate, setRaceDate] = useState('');
  const [city, setCity] = useState('');
  const [goalType, setGoalType] = useState<SharedGoalType>('hybrid_race');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    await createCrew({
      name: name.trim(),
      raceName: raceName.trim() || undefined,
      raceDate: raceDate.trim() || undefined,
      city: city.trim() || undefined,
      goalType,
    });
    setLoading(false);
    router.replace('/invite-crew');
  };

  return (
    <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Create a Crew" subtitle="Train together. Stay accountable." showBack />
      <View className="px-4 pb-8">
        <Input label="Crew Name" placeholder="Pace Chasers" value={name} onChangeText={setName} />
        <Input label="Race / Event (optional)" placeholder="Miami Hybrid Doubles" value={raceName} onChangeText={setRaceName} />
        <Input label="Race Date (optional)" placeholder="2026-09-03" value={raceDate} onChangeText={setRaceDate} />
        <Input label="City (optional)" placeholder="Miami" value={city} onChangeText={setCity} />

        <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">Goal Type</Text>
        <ChipSelect options={GOALS} selected={goalType} onSelect={(v) => setGoalType(v as SharedGoalType)} />

        <Button title="Create Crew" onPress={handleCreate} loading={loading} className="mt-6" />
      </View>
    </ScrollView>
  );
}

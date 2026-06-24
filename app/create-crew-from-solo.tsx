import { useState } from 'react';
import { View, Text, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';

export default function CreateCrewFromSoloScreen() {
  const router = useRouter();
  const createCrewFromSolo = useAuthStore((s) => s.createCrewFromSolo);
  const [name, setName] = useState('My Race Crew');
  const [shareRacePrep, setShareRacePrep] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    await createCrewFromSolo({ name, shareRacePrep });
    setLoading(false);
    router.replace('/(tabs)/team');
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Create a Crew" subtitle="From your solo race prep" showBack />
      <Input label="Crew Name" value={name} onChangeText={setName} className="mb-4" />
      <Card className="mb-6 flex-row items-center justify-between py-3">
        <View className="flex-1 mr-4">
          <Text className="text-body text-text-primary font-medium">Share active race prep with Crew</Text>
          <Text className="text-caption text-text-secondary mt-1">
            Planned sessions, workouts, station scores, and strategy move to your Crew.
          </Text>
        </View>
        <Switch
          value={shareRacePrep}
          onValueChange={setShareRacePrep}
          trackColor={{ false: '#2A2A2E', true: '#B8FF00' }}
          thumbColor="#FFFFFF"
        />
      </Card>
      <Button title="Create Crew" onPress={handleCreate} loading={loading} />
    </ScreenContainer>
  );
}

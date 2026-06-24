import { useState } from 'react';
import { View, Text, Alert, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { useCrewMembers } from '@/hooks/useTeamData';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';

export default function RacePartnersScreen() {
  const router = useRouter();
  const members = useCrewMembers();
  const { data: appData } = useAppDataSnapshot();
  const existingPair = appData?.racePartnerPair ?? null;
  const setRacePartners = useAuthStore((s) => s.setRacePartners);
  const [selected, setSelected] = useState<string[]>(
    existingPair
      ? [existingPair.athlete_one_profile_id, existingPair.athlete_two_profile_id]
      : []
  );
  const [loading, setLoading] = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const save = async () => {
    if (selected.length !== 2) {
      Alert.alert('Select two athletes', 'Choose exactly two crew members as race partners.');
      return;
    }
    setLoading(true);
    await setRacePartners(selected[0], selected[1]);
    setLoading(false);
    router.back();
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Race Partners" subtitle="Select two athletes for race-day strategy" showBack />

      {members.length === 0 ? (
        <Text className="text-body text-text-secondary px-4">Add crew members before setting race partners.</Text>
      ) : (
        members.map((member) => {
          const isSelected = selected.includes(member.id);
          return (
            <Pressable key={member.id} onPress={() => toggle(member.id)}>
              <Card className={`mb-2 mx-4 flex-row items-center gap-3 ${isSelected ? 'border-accent/40' : ''}`}>
                <Avatar name={`${member.first_name} ${member.last_name}`} uri={member.avatar_url} />
                <Text className="text-body text-text-primary flex-1">{member.first_name} {member.last_name}</Text>
                {isSelected ? <Text className="text-caption text-accent font-semibold">Selected</Text> : null}
              </Card>
            </Pressable>
          );
        })
      )}

      <View className="px-4 mt-4">
        <Button title="Save Race Partners" onPress={save} loading={loading} disabled={selected.length !== 2} />
      </View>
    </ScreenContainer>
  );
}

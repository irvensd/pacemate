import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTeam } from '@/hooks/useTeamData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDuration } from '@/lib/utils';

export default function RaceSettingsScreen() {
  const router = useRouter();
  const team = useTeam();

  if (!team) return null;

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Race Settings" subtitle="Manage your event details" showBack />

      <Card className="mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Event</Text>
        <Text className="text-title text-text-primary font-semibold">{team.race_name}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Team</Text>
        <Text className="text-body-lg text-text-primary">{team.name}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Race Date</Text>
        <Text className="text-body-lg text-text-primary">{team.race_date}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Location</Text>
        <Text className="text-body-lg text-text-primary">{team.race_city}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Goal Time</Text>
        <Text className="text-body-lg text-accent font-semibold">
          {formatDuration(team.goal_finish_time_seconds)}
        </Text>
      </Card>
      <Card className="mb-6">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Projected Time</Text>
        <Text className="text-body-lg text-warning font-semibold">
          {formatDuration(team.projected_finish_time_seconds)}
        </Text>
      </Card>

      <Text className="text-caption text-text-tertiary text-center mb-4">
        Editing race details will be available with Supabase sync.
      </Text>
      <Button title="Done" variant="outline" onPress={() => router.back()} />
    </ScreenContainer>
  );
}

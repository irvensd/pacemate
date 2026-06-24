import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { useTeam, useCrewMembers, useIsCrewAdmin, useRacePartners } from '@/hooks/useTeamData';
import { daysUntil } from '@/lib/utils';
import { SHARED_GOAL_LABELS } from '@/types';
import { useSubscription } from '@/hooks/useSubscription';
import { PlanBadge } from '@/components/subscription/ProBadge';

export default function CrewSettingsScreen() {
  const router = useRouter();
  const team = useTeam();
  const members = useCrewMembers();
  const isAdmin = useIsCrewAdmin();
  const racePartners = useRacePartners();
  const { plan, memberLimit } = useSubscription();

  if (!team) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Crew Settings" showBack />
        <Text className="text-body text-text-secondary">You are in solo mode. Create or join a Crew to unlock settings.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Crew Settings" subtitle={team.name} showBack />

      <Card className="mb-3">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Crew</Text>
        <View className="flex-row items-center gap-2">
          <Text className="text-title text-text-primary font-semibold">{team.name}</Text>
          <PlanBadge plan={plan} />
        </View>
        <Text className="text-body text-text-secondary mt-1">{members.length} of {memberLimit} members</Text>
      </Card>

      <Card className="mb-3">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Shared Goal</Text>
        <Text className="text-body text-text-primary">{team.race_name}</Text>
        <Text className="text-caption text-text-secondary mt-1">
          {team.shared_goal_type ? SHARED_GOAL_LABELS[team.shared_goal_type] : 'Hybrid Race'} · {team.race_city} · {daysUntil(team.race_date)} days out
        </Text>
      </Card>

      {isAdmin && members.length >= 2 && (
        <Pressable onPress={() => router.push('/race-partners')}>
          <Card className="mb-3 flex-row items-center py-3.5">
            <View className="flex-1">
              <Text className="text-body text-text-primary font-semibold">Race Partners</Text>
              <Text className="text-caption text-text-secondary mt-0.5">
                {racePartners.length === 2
                  ? `${racePartners[0].first_name} & ${racePartners[1].first_name}`
                  : 'Select two athletes for race strategy'}
              </Text>
            </View>
            <ChevronRight size={18} color="#636366" />
          </Card>
        </Pressable>
      )}

      <Pressable onPress={() => router.push('/crew-plan')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Crew Plan</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push('/invite-crew')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Invite Friends</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>
    </ScreenContainer>
  );
}

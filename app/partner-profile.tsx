import { View, Text } from 'react-native';
import { usePartner, usePartnerCommitment } from '@/hooks/useTeamData';
import { useAuthStore } from '@/store/authStore';
import { ScreenContainer, SectionHeader, MetricTile } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getPartnerStatus } from '@/lib/readiness';
import { isThisWeek, formatRelativeTime } from '@/lib/utils';
import { WORKOUT_TYPE_LABELS, STATION_LABELS } from '@/types';

export default function PartnerProfileScreen() {
  const partner = usePartner();
  const partnerCommitment = usePartnerCommitment();
  const demoState = useAuthStore((s) => s.demoState);

  if (!partner || !demoState) return null;

  const workouts = demoState.workouts.filter((w) => w.profile_id === partner.id);
  const completed = workouts.filter((w) => !w.skipped && w.completed_at);
  const thisWeek = completed.filter((w) => w.completed_at && isThisWeek(w.completed_at));
  const status = getPartnerStatus(partner.id, demoState.workouts, partnerCommitment);
  const recentWorkouts = completed.slice(0, 5);

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title={`${partner.first_name}'s Profile`} showBack />

      <View className="items-center mb-6">
        <Avatar name={`${partner.first_name} ${partner.last_name}`} uri={partner.avatar_url} size="xl" />
        <Text className="text-title-lg text-text-primary font-bold mt-3">
          {partner.first_name} {partner.last_name}
        </Text>
        <Text className="text-body text-text-secondary">{partner.city}</Text>
        <View className="mt-2">
          <Badge label={partner.experience_level} variant="secondary" />
        </View>
        <View className="mt-3">
          <StatusBadge status={status} />
        </View>
      </View>

      <View className="flex-row gap-2 mb-6">
        <MetricTile label="This Week" value={thisWeek.length} accent />
        <MetricTile label="Total" value={completed.length} />
        <MetricTile label="Target" value={partnerCommitment?.weekly_target_sessions ?? 4} />
      </View>

      <SectionHeader title="Recent Workouts" />
      {recentWorkouts.map((w) => (
        <Card key={w.id} className="mb-2 py-3">
          <Text className="text-body text-text-primary font-medium">
            {WORKOUT_TYPE_LABELS[w.workout_type]}
          </Text>
          <Text className="text-caption text-text-secondary">
            {w.duration_minutes}min · Effort {w.perceived_effort}/10 · {formatRelativeTime(w.completed_at!)}
          </Text>
        </Card>
      ))}

      <SectionHeader title="Station Scores" />
      {demoState.stationScores
        .filter((s) => s.profile_id === partner.id)
        .slice(0, 5)
        .map((s) => (
          <Card key={s.id} className="mb-2 py-3 flex-row justify-between">
            <Text className="text-body text-text-primary">{STATION_LABELS[s.station_name]}</Text>
            <Text className="text-body text-accent">{s.score_value} {s.unit}</Text>
          </Card>
        ))}
    </ScreenContainer>
  );
}

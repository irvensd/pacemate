import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { useMemberStatus, usePartner } from '@/hooks/useTeamData';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { useCommitmentQuery } from '@/hooks/queries/useSupabaseQueries';
import { ScreenContainer, SectionHeader, MetricTile } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { isThisWeek, formatRelativeTime } from '@/lib/utils';
import { WORKOUT_TYPE_LABELS, STATION_LABELS } from '@/types';

export default function PartnerProfileScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const partner = usePartner();
  const { data: appData, isLoading, isError, refetch } = useAppDataSnapshot();
  const { data: commitment } = useCommitmentQuery();

  const profile = useMemo(() => {
    if (id && appData) return appData.profiles.find((p) => p.id === id);
    return partner;
  }, [id, appData, partner]);

  const status = useMemberStatus(profile?.id ?? '');

  if (isLoading) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Profile" showBack />
        <Text className="text-body text-text-secondary px-4">Loading…</Text>
      </ScreenContainer>
    );
  }

  if (isError || !profile || !appData) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Profile" showBack />
        <Text className="text-body text-text-secondary px-4">Profile not found.</Text>
      </ScreenContainer>
    );
  }

  const workouts = appData.workouts.filter((w) => w.profile_id === profile.id);
  const completed = workouts.filter((w) => !w.skipped && w.completed_at);
  const thisWeek = completed.filter((w) => w.completed_at && isThisWeek(w.completed_at));
  const recentWorkouts = completed.slice(0, 5);
  const weeklyTarget = commitment?.weekly_target_sessions ?? 4;

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title={`${profile.first_name}'s Profile`} showBack />

      <View className="items-center mb-6">
        <Avatar name={`${profile.first_name} ${profile.last_name}`} uri={profile.avatar_url} size="xl" />
        <Text className="text-title-lg text-text-primary font-bold mt-3">
          {profile.first_name} {profile.last_name}
        </Text>
        <Text className="text-body text-text-secondary">{profile.city}</Text>
        <View className="mt-2">
          <Badge label={profile.experience_level} variant="secondary" />
        </View>
        <View className="mt-3">
          <StatusBadge status={status} />
        </View>
      </View>

      <View className="flex-row gap-2 mb-6">
        <MetricTile label="This Week" value={thisWeek.length} accent />
        <MetricTile label="Total" value={completed.length} />
        <MetricTile label="Target" value={weeklyTarget} />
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
      {appData.stationScores
        .filter((s) => s.profile_id === profile.id)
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

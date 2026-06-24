import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useProfileQuery } from '@/hooks/queries/useSupabaseQueries';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { WORKOUT_TYPE_LABELS } from '@/types';
import { formatRelativeTime } from '@/lib/utils';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: appData, isLoading, isError, refetch } = useAppDataSnapshot();
  const profileQ = useProfileQuery();

  const workout = useMemo(
    () => appData?.workouts.find((w) => w.id === id),
    [appData, id]
  );

  const profile = profileQ.data;

  if (isLoading) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Workout" showBack />
        <Text className="text-body text-text-secondary px-4">Loading…</Text>
      </ScreenContainer>
    );
  }

  if (isError || !workout) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Workout" showBack />
        <Text className="text-body text-text-secondary px-4">
          {isError ? 'Could not load workout.' : 'Workout not found.'}
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Workout Detail" showBack />
      <Card variant="elevated" className="mb-4">
        <View className="flex-row items-center gap-3 mb-4">
          <Avatar
            name={profile ? `${profile.first_name} ${profile.last_name}` : '?'}
            uri={profile?.avatar_url}
          />
          <View>
            <Text className="text-title text-text-primary font-semibold">
              {WORKOUT_TYPE_LABELS[workout.workout_type]}
            </Text>
            <Text className="text-caption text-text-secondary">
              {workout.completed_at ? formatRelativeTime(workout.completed_at) : 'Skipped'}
            </Text>
          </View>
        </View>

        {workout.skipped ? (
          <Badge label={`Skipped: ${workout.skip_reason}`} variant="warning" />
        ) : (
          <View className="gap-3">
            {workout.duration_minutes && (
              <View>
                <Text className="text-caption text-text-tertiary uppercase">Duration</Text>
                <Text className="text-body-lg text-text-primary">{workout.duration_minutes} min</Text>
              </View>
            )}
            {workout.perceived_effort && (
              <View>
                <Text className="text-caption text-text-tertiary uppercase">Effort</Text>
                <Text className="text-body-lg text-accent">{workout.perceived_effort}/10</Text>
              </View>
            )}
            {workout.notes && (
              <View>
                <Text className="text-caption text-text-tertiary uppercase">Notes</Text>
                <Text className="text-body text-text-primary">{workout.notes}</Text>
              </View>
            )}
          </View>
        )}
      </Card>
    </ScreenContainer>
  );
}

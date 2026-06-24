import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { formatDuration, daysUntil } from '@/lib/utils';
import type { RaceContext, ReadinessBreakdown, Team } from '@/types';

interface CountdownCardProps {
  race: RaceContext;
  readiness: ReadinessBreakdown;
  days?: number;
  readinessLabel?: string;
}

export function CountdownCard({
  race,
  readiness,
  days,
  readinessLabel = 'Readiness',
}: CountdownCardProps) {
  const dayCount = days ?? daysUntil(race.race_date);

  return (
    <Card variant="elevated" className="mb-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-4">
          <Text className="text-overline text-accent uppercase mb-1">Race Countdown</Text>
          <Text className="text-display-lg text-text-primary font-bold">{dayCount}</Text>
          <Text className="text-body text-text-secondary">days to {race.race_name}</Text>
          <View className="flex-row mt-4 gap-4">
            <View>
              <Text className="text-caption text-text-tertiary uppercase">Goal</Text>
              <Text className="text-body-lg text-text-primary font-semibold">
                {formatDuration(race.goal_finish_time_seconds)}
              </Text>
            </View>
            <View>
              <Text className="text-caption text-text-tertiary uppercase">Projected</Text>
              <Text className="text-body-lg text-warning font-semibold">
                {formatDuration(race.projected_finish_time_seconds)}
              </Text>
            </View>
          </View>
        </View>
        <ProgressRing
          progress={readiness.score}
          size={100}
          strokeWidth={6}
          label={`${readiness.score}`}
          sublabel={readinessLabel}
        />
      </View>
    </Card>
  );
}

export function teamToRaceContext(team: Team): RaceContext {
  return {
    id: team.id,
    race_name: team.race_name,
    race_date: team.race_date,
    race_city: team.race_city,
    goal_finish_time_seconds: team.goal_finish_time_seconds,
    projected_finish_time_seconds: team.projected_finish_time_seconds,
  };
}

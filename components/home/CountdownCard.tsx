import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { formatDuration, daysUntil } from '@/lib/utils';
import type { Team, ReadinessBreakdown } from '@/types';

interface CountdownCardProps {
  team: Team;
  readiness: ReadinessBreakdown;
}

export function CountdownCard({ team, readiness }: CountdownCardProps) {
  const days = daysUntil(team.race_date);

  return (
    <Card variant="elevated" className="mb-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-4">
          <Text className="text-overline text-accent uppercase mb-1">Race Countdown</Text>
          <Text className="text-display-lg text-text-primary font-bold">{days}</Text>
          <Text className="text-body text-text-secondary">days to {team.race_name}</Text>
          <View className="flex-row mt-4 gap-4">
            <View>
              <Text className="text-caption text-text-tertiary uppercase">Goal</Text>
              <Text className="text-body-lg text-text-primary font-semibold">
                {formatDuration(team.goal_finish_time_seconds)}
              </Text>
            </View>
            <View>
              <Text className="text-caption text-text-tertiary uppercase">Projected</Text>
              <Text className="text-body-lg text-warning font-semibold">
                {formatDuration(team.projected_finish_time_seconds)}
              </Text>
            </View>
          </View>
        </View>
        <ProgressRing
          progress={readiness.score}
          size={100}
          strokeWidth={6}
          label={`${readiness.score}`}
          sublabel="Readiness"
        />
      </View>
    </Card>
  );
}

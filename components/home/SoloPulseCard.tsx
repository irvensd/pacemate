import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { MetricTile } from '@/components/ui/ScreenContainer';

interface SoloPulseCardProps {
  streak: number;
  sessionsThisWeek: number;
  missedSessions: number;
  completionRate: number;
}

export function SoloPulseCard({
  streak,
  sessionsThisWeek,
  missedSessions,
  completionRate,
}: SoloPulseCardProps) {
  return (
    <View className="mb-4">
      <Text className="text-overline text-text-tertiary uppercase mb-2 px-1">Your Pulse</Text>
      <View className="flex-row gap-2 mb-2">
        <MetricTile label="Streak" value={`${streak}d`} accent />
        <MetricTile label="This week" value={sessionsThisWeek} />
      </View>
      <View className="flex-row gap-2">
        <MetricTile label="Missed" value={missedSessions} />
        <MetricTile label="Completion" value={`${completionRate}%`} accent />
      </View>
    </View>
  );
}

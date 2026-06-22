import { View, Text } from 'react-native';
import { Flame, Users, AlertCircle, Calendar } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { MetricTile } from '@/components/ui/ScreenContainer';

interface TeamPulseProps {
  userStreak: number;
  partnerStreak: number;
  teamSessions: number;
  missedSessions: number;
  daysSinceReview: number;
}

export function TeamPulse({
  userStreak,
  partnerStreak,
  teamSessions,
  missedSessions,
  daysSinceReview,
}: TeamPulseProps) {
  return (
    <View>
      <Text className="text-title text-text-primary font-semibold mb-3">Team Pulse</Text>
      <View className="flex-row gap-2 mb-2">
        <MetricTile label="Your Streak" value={`${userStreak}d`} accent />
        <MetricTile label="Partner Streak" value={`${partnerStreak}d`} />
      </View>
      <View className="flex-row gap-2">
        <MetricTile label="Team Sessions" value={teamSessions} />
        <MetricTile label="Missed" value={missedSessions} />
      </View>
      {daysSinceReview >= 5 && (
        <Card variant="secondary" className="mt-3 flex-row items-center gap-3 py-3">
          <Calendar size={18} color="#4DA3FF" />
          <Text className="text-body text-secondary flex-1">
            {daysSinceReview} days since last joint strategy review
          </Text>
        </Card>
      )}
    </View>
  );
}

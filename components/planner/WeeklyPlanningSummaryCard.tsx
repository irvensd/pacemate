import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import {
  getPlanningProgress,
  getSummaryHeadline,
  getSummarySupportingText,
} from '@/lib/planner/helpers';

interface WeeklyPlanningSummaryCardProps {
  plannedCount: number;
  targetCount: number;
  isSolo: boolean;
  showCopyLastWeek?: boolean;
  onCopyLastWeek?: () => void;
}

export function WeeklyPlanningSummaryCard({
  plannedCount,
  targetCount,
  isSolo,
  showCopyLastWeek,
  onCopyLastWeek,
}: WeeklyPlanningSummaryCardProps) {
  const progress = getPlanningProgress(plannedCount, targetCount);
  const headline = getSummaryHeadline(plannedCount, targetCount);
  const supporting = getSummarySupportingText(plannedCount, targetCount, isSolo);

  return (
    <Card className="mb-4 py-3.5">
      <Text className="text-overline text-text-tertiary uppercase mb-1.5">Weekly Commitment</Text>
      <Text className="text-body text-text-primary font-semibold mb-1">{headline}</Text>
      <Text className="text-caption text-text-secondary mb-3">{supporting}</Text>

      <View className="h-1.5 bg-surface rounded-full overflow-hidden mb-3">
        <View
          className="h-full bg-accent rounded-full"
          style={{ width: `${progress}%` }}
        />
      </View>

      {showCopyLastWeek && onCopyLastWeek && (
        <Pressable onPress={onCopyLastWeek} hitSlop={8}>
          <Text className="text-caption text-accent font-semibold">Copy Last Week</Text>
        </Pressable>
      )}
    </Card>
  );
}

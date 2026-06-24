import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { WORKOUT_TYPE_LABELS } from '@/types';
import type { PlannedSession } from '@/types';

interface SoloCommitmentCardProps {
  session: PlannedSession | null;
  onLogWorkout: () => void;
  onPlanWeek: () => void;
}

export function SoloCommitmentCard({ session, onLogWorkout, onPlanWeek }: SoloCommitmentCardProps) {
  if (!session) {
    return (
      <Card className="mb-4 py-4">
        <Text className="text-title text-text-primary font-semibold mb-1">Today&apos;s Commitment</Text>
        <Text className="text-body text-text-secondary mb-4">No workout planned for today.</Text>
        <Button title="Plan My Week" variant="outline" size="sm" onPress={onPlanWeek} />
      </Card>
    );
  }

  return (
    <Card variant="elevated" className="mb-4">
      <Text className="text-overline text-accent uppercase mb-1">Today&apos;s Commitment</Text>
      <Text className="text-title text-text-primary font-semibold mb-1">{session.title}</Text>
      <Text className="text-body text-text-secondary mb-1">
        {WORKOUT_TYPE_LABELS[session.workout_type]}
        {session.scheduled_time ? ` · ${session.scheduled_time}` : ''}
      </Text>
      <Text className="text-caption text-text-tertiary capitalize mb-4">{session.status}</Text>
      <Button title="Log Workout" onPress={onLogWorkout} className="mb-2" />
      <Button title="Plan My Week" variant="outline" size="sm" onPress={onPlanWeek} />
    </Card>
  );
}

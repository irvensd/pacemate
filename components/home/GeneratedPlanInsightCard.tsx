import { Text } from 'react-native';
import { Card } from '@/components/ui/Card';

interface GeneratedPlanInsightCardProps {
  message: string;
}

export function GeneratedPlanInsightCard({ message }: GeneratedPlanInsightCardProps) {
  if (!message) return null;
  return (
    <Card className="mb-4 py-3">
      <Text className="text-overline text-text-tertiary uppercase mb-1">Plan Insight</Text>
      <Text className="text-caption text-text-secondary">{message}</Text>
    </Card>
  );
}

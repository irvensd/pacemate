import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface InviteHintCardProps {
  onPress: () => void;
}

export function InviteHintCard({ onPress }: InviteHintCardProps) {
  return (
    <Card variant="secondary" className="mb-4 py-4">
      <Text className="text-body text-text-primary font-semibold mb-1">Train better with people.</Text>
      <Text className="text-caption text-text-secondary mb-3">
        Invite a race partner or Crew when you are ready.
      </Text>
      <Button title="Invite Someone" variant="outline" size="sm" onPress={onPress} />
    </Card>
  );
}

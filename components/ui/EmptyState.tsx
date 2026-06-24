import { View, Text } from 'react-native';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="items-center justify-center py-12 px-6">
      <Text className="text-title-sm text-text-primary font-semibold text-center mb-2">{title}</Text>
      {description ? (
        <Text className="text-body text-text-secondary text-center mb-6">{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} variant="outline" />
      ) : null}
    </View>
  );
}

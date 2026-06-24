import { Pressable, Text, View } from 'react-native';
import { cn } from '@/lib/utils';

interface SelectableCardProps {
  title: string;
  description?: string;
  selected?: boolean;
  onPress: () => void;
  compact?: boolean;
  featured?: boolean;
}

export function SelectableCard({
  title,
  description,
  selected,
  onPress,
  compact,
  featured,
}: SelectableCardProps) {
  return (
    <Pressable onPress={onPress}>
      <View
        className={cn(
          'rounded-xl border px-4 py-3.5 mb-2',
          selected ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border',
          featured && !selected && 'border-accent/25',
          compact && 'py-3'
        )}
      >
        <Text
          className={cn(
            'text-body font-semibold',
            selected ? 'text-accent' : 'text-text-primary'
          )}
        >
          {title}
        </Text>
        {description ? (
          <Text className="text-caption text-text-secondary mt-1">{description}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

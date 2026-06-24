import { View, Text } from 'react-native';
import { cn } from '@/lib/utils';

interface ProBadgeProps {
  className?: string;
  compact?: boolean;
}

export function ProBadge({ className, compact = false }: ProBadgeProps) {
  return (
    <View
      className={cn(
        'px-2 py-0.5 rounded-md border border-accent/50 bg-accent-dim',
        compact && 'px-1.5',
        className
      )}
    >
      <Text className="text-overline text-accent font-bold uppercase tracking-wider">Pro</Text>
    </View>
  );
}

export function PlanBadge({
  plan,
  className,
}: {
  plan: 'free' | 'pro';
  className?: string;
}) {
  if (plan === 'pro') return <ProBadge className={className} />;
  return (
    <View className={cn('px-2 py-0.5 rounded-md border border-border bg-surface', className)}>
      <Text className="text-overline text-text-secondary font-semibold uppercase tracking-wider">
        Free
      </Text>
    </View>
  );
}

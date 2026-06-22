import { View, Text } from 'react-native';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'accent' | 'secondary' | 'warning' | 'danger' | 'success';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-surface-elevated border-border',
  accent: 'bg-accent-dim border-accent/40',
  secondary: 'bg-secondary-dim border-secondary/40',
  warning: 'bg-warning-dim border-warning/40',
  danger: 'bg-danger-dim border-danger/40',
  success: 'bg-accent-dim border-accent/40',
};

const textStyles: Record<BadgeVariant, string> = {
  default: 'text-text-secondary',
  accent: 'text-accent',
  secondary: 'text-secondary',
  warning: 'text-warning',
  danger: 'text-danger',
  success: 'text-accent',
};

export function Badge({ label, variant = 'default', className }: BadgeProps) {
  return (
    <View className={cn('px-2.5 py-1 rounded-md border self-start', variantStyles[variant], className)}>
      <Text className={cn('text-overline uppercase', textStyles[variant])}>{label}</Text>
    </View>
  );
}

export function StatusBadge({
  status,
}: {
  status: 'on_track' | 'needs_attention' | 'resting' | 'catching_up';
}) {
  const config = {
    on_track: { label: 'On Track', variant: 'success' as const },
    needs_attention: { label: 'Needs Attention', variant: 'warning' as const },
    resting: { label: 'Resting', variant: 'secondary' as const },
    catching_up: { label: 'Catching Up', variant: 'warning' as const },
  };
  const { label, variant } = config[status];
  return <Badge label={label} variant={variant} />;
}

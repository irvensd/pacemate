import { View, type ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

type CardVariant = 'default' | 'elevated' | 'accent' | 'secondary';

interface CardProps extends ViewProps {
  variant?: CardVariant;
  className?: string;
}

const variantStyles: Record<CardVariant, string> = {
  default: 'bg-surface border border-border',
  elevated: 'bg-surface-elevated border border-border',
  accent: 'bg-accent-dim border border-accent/30',
  secondary: 'bg-secondary-dim border border-secondary/30',
};

export function Card({ variant = 'default', className, children, ...props }: CardProps) {
  return (
    <View className={cn('rounded-xl p-4', variantStyles[variant], className)} {...props}>
      {children}
    </View>
  );
}

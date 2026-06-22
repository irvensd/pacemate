import { Pressable, Text, ActivityIndicator, type PressableProps } from 'react-native';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends PressableProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
  textClassName?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-accent active:bg-accent-muted',
  secondary: 'bg-secondary active:opacity-90',
  outline: 'bg-transparent border border-border active:bg-surface-elevated',
  ghost: 'bg-transparent active:bg-surface-elevated',
  danger: 'bg-danger active:opacity-90',
};

const textVariantStyles: Record<ButtonVariant, string> = {
  primary: 'text-background font-semibold',
  secondary: 'text-text-primary font-semibold',
  outline: 'text-text-primary font-medium',
  ghost: 'text-text-secondary font-medium',
  danger: 'text-text-primary font-semibold',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2.5 rounded-md',
  md: 'px-6 py-3.5 rounded-lg',
  lg: 'px-8 py-4 rounded-xl',
};

const textSizeStyles: Record<ButtonSize, string> = {
  sm: 'text-caption',
  md: 'text-body',
  lg: 'text-body-lg',
};

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  textClassName,
  ...props
}: ButtonProps) {
  return (
    <Pressable
      className={cn(
        'items-center justify-center flex-row',
        variantStyles[variant],
        sizeStyles[size],
        (disabled || loading) && 'opacity-50',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#0A0A0B' : '#FFFFFF'} />
      ) : (
        <Text className={cn(textVariantStyles[variant], textSizeStyles[size], textClassName)}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

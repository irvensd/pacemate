import { forwardRef, type ReactNode } from 'react';
import { TextInput, View, Text, type TextInputProps } from 'react-native';
import { cn } from '@/lib/utils';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
  rightAccessory?: ReactNode;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, containerClassName, className, rightAccessory, ...props },
  ref
) {
  return (
    <View className={cn('mb-4', containerClassName)}>
      {label ? (
        <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
          {label}
        </Text>
      ) : null}
      <View className="relative justify-center">
        <TextInput
          ref={ref}
          className={cn(
            'bg-surface border border-border rounded-lg px-4 py-3.5 text-body text-text-primary',
            rightAccessory && 'pr-12',
            error && 'border-danger',
            className
          )}
          placeholderTextColor="#636366"
          {...props}
        />
        {rightAccessory ? (
          <View className="absolute right-1 top-0 bottom-0 justify-center">{rightAccessory}</View>
        ) : null}
      </View>
      {error ? (
        <Text className="text-caption text-danger mt-1" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
});

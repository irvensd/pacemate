import { TextInput, View, Text, type TextInputProps } from 'react-native';
import { cn } from '@/lib/utils';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function Input({ label, error, containerClassName, className, ...props }: InputProps) {
  return (
    <View className={cn('mb-4', containerClassName)}>
      {label && (
        <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
          {label}
        </Text>
      )}
      <TextInput
        className={cn(
          'bg-surface border border-border rounded-lg px-4 py-3.5 text-body text-text-primary',
          error && 'border-danger',
          className
        )}
        placeholderTextColor="#636366"
        {...props}
      />
      {error && <Text className="text-caption text-danger mt-1">{error}</Text>}
    </View>
  );
}

import { View, Text } from 'react-native';
import type { ReactNode } from 'react';
import { Button } from './Button';

interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  loadingFallback?: ReactNode;
  children: ReactNode;
}

export function QueryState({
  isLoading,
  isError,
  errorMessage = 'Something went wrong loading your data.',
  onRetry,
  loadingFallback,
  children,
}: QueryStateProps) {
  if (isLoading) {
    return <>{loadingFallback ?? null}</>;
  }
  if (isError) {
    return (
      <View className="items-center justify-center py-12 px-6">
        <Text className="text-body text-text-secondary text-center mb-4">{errorMessage}</Text>
        {onRetry ? <Button title="Try Again" onPress={onRetry} variant="outline" /> : null}
      </View>
    );
  }
  return <>{children}</>;
}

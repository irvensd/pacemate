import { View, Text } from 'react-native';

interface SetupProgressBarProps {
  step: number;
  totalSteps?: number;
}

export function SetupProgressBar({ step, totalSteps = 5 }: SetupProgressBarProps) {
  return (
    <View className="mb-5">
      <Text className="text-caption text-text-tertiary mb-2">
        Step {step} of {totalSteps}
      </Text>
      <View className="flex-row gap-1.5">
        {Array.from({ length: totalSteps }, (_, i) => (
          <View
            key={i}
            className={`flex-1 h-1 rounded-full ${i + 1 <= step ? 'bg-accent' : 'bg-border'}`}
          />
        ))}
      </View>
    </View>
  );
}

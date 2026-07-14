import { View, Text } from 'react-native';

type ProgressVariant = 'account' | 'training';

interface SetupProgressBarProps {
  step: number;
  totalSteps?: number;
  variant?: ProgressVariant;
}

export function SetupProgressBar({
  step,
  totalSteps = 5,
  variant = 'account',
}: SetupProgressBarProps) {
  const label =
    variant === 'training'
      ? `Training setup · ${step} of ${totalSteps}`
      : `Step ${step} of ${totalSteps}`;

  return (
    <View className="mb-5">
      <Text className="text-caption text-text-tertiary mb-2">{label}</Text>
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

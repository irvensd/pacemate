import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SetupProgressBar } from './SetupProgressBar';
import { Button } from '@/components/ui/Button';

interface SetupStepLayoutProps {
  step: number;
  screenTitle?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  continueLabel?: string;
  onContinue: () => void;
  continueDisabled?: boolean;
  onBack?: () => void;
  onSaveLater?: () => void;
  showSaveLater?: boolean;
  loading?: boolean;
  totalSteps?: number;
}

export function SetupStepLayout({
  step,
  screenTitle = 'Training setup',
  title,
  subtitle,
  children,
  continueLabel = 'Continue',
  onContinue,
  continueDisabled,
  onBack,
  onSaveLater,
  showSaveLater,
  loading,
  totalSteps = 6,
}: SetupStepLayoutProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 flex-row items-center justify-between mb-2">
        <Pressable
          onPress={onBack ?? (() => router.back())}
          className="w-10 h-10 rounded-full bg-surface border border-border items-center justify-center"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color="#FFFFFF" />
        </Pressable>
        {showSaveLater && onSaveLater ? (
          <Pressable onPress={onSaveLater} hitSlop={8}>
            <Text className="text-caption text-accent font-semibold">Do this later</Text>
          </Pressable>
        ) : (
          <View className="w-10" />
        )}
      </View>

      <ScrollView
        className="flex-1 px-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <Text className="text-overline text-text-tertiary uppercase tracking-wider mb-3">{screenTitle}</Text>
        <SetupProgressBar step={step} totalSteps={totalSteps} variant="training" />
        <Text className="text-title-lg text-text-primary font-bold mb-1">{title}</Text>
        <Text className="text-body text-text-secondary mb-6">{subtitle}</Text>
        {children}
      </ScrollView>

      <View
        className="px-4 pt-3 border-t border-border bg-background"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <Button
          title={continueLabel}
          onPress={onContinue}
          disabled={continueDisabled}
          loading={loading}
          size="lg"
        />
      </View>
    </View>
  );
}

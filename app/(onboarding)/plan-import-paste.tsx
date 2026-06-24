import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { importPlanService } from '@/lib/plan-import/ImportPlanService';
import { getDemoPlanForFormat } from '@/lib/plan-import/demoPlans';
import { countParsedSessions } from '@/lib/plan-import/mapToPlannedSessions';
import { ONBOARDING_COPY } from '@/lib/onboarding/planCopy';

export default function PlanImportPasteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const eventFormat = useAuthStore((s) => s.onboardingSoloRace.eventFormat);
  const setPendingImportedPlan = useAuthStore((s) => s.setPendingImportedPlan);

  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleDemo = () => {
    setText(getDemoPlanForFormat(eventFormat));
    setError(null);
  };

  const handleContinue = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Paste your plan or try the demo plan.');
      return;
    }
    const parsed = importPlanService.parseText(trimmed);
    if (countParsedSessions(parsed) === 0) {
      setError('We could not find any sessions. Check your formatting and try again.');
      return;
    }
    setPendingImportedPlan(parsed);
    router.push('/(onboarding)/plan-import-review');
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
        <ScreenHeader
          title={ONBOARDING_COPY.importPasteTitle}
          subtitle={ONBOARDING_COPY.importPasteSubtitle}
          showBack
        />
        <View className="px-4 pb-4">
          <View className="flex-row gap-2 mb-3">
            <Pressable onPress={handleDemo} className="px-3 py-2 rounded-lg border bg-surface border-border">
              <Text className="text-caption text-text-primary font-medium">Import Demo Plan</Text>
            </Pressable>
          </View>

          <Text className="text-caption text-text-secondary font-medium uppercase tracking-wider mb-2">
            Your plan
          </Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-body text-text-primary min-h-[280px]"
            placeholder="Paste your weekly plan here…"
            placeholderTextColor="#636366"
            multiline
            textAlignVertical="top"
            value={text}
            onChangeText={(v) => {
              setText(v);
              setError(null);
            }}
          />
          {error && <Text className="text-caption text-danger mt-2">{error}</Text>}
        </View>
      </ScrollView>

      <View className="px-4 pt-3 border-t border-border">
        <Button title="Review Plan" onPress={handleContinue} size="lg" disabled={!text.trim()} />
      </View>
    </View>
  );
}

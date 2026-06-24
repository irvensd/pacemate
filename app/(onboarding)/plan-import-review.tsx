import { useMemo } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { countParsedSessions } from '@/lib/plan-import/mapToPlannedSessions';
import { getSessionSubtitle } from '@/lib/planner/sessionDisplay';
import { ONBOARDING_COPY } from '@/lib/onboarding/planCopy';
import { DAY_LABELS } from '@/types';
import { mapParsedPlanToSessions } from '@/lib/plan-import/mapToPlannedSessions';
import { generateId } from '@/lib/utils';

export default function PlanImportReviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const pendingPlan = useAuthStore((s) => s.pendingImportedPlan);
  const completeImportedOnboarding = useAuthStore((s) => s.completeImportedOnboarding);
  const setPendingImportedPlan = useAuthStore((s) => s.setPendingImportedPlan);

  const previewSessions = useMemo(() => {
    if (!pendingPlan) return [];
    return mapParsedPlanToSessions(pendingPlan, {
      profileId: 'preview',
      soloCycleId: 'preview',
      weeklyPlanId: generateId(),
    });
  }, [pendingPlan]);

  if (!pendingPlan) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-4">
        <Text className="text-body text-text-secondary text-center mb-4">No plan to review.</Text>
        <Button title="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  const sessionCount = countParsedSessions(pendingPlan);

  const handleApply = async () => {
    await completeImportedOnboarding(pendingPlan);
    setPendingImportedPlan(null);
    router.replace('/(onboarding)/accountability-setup');
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={ONBOARDING_COPY.importReviewTitle}
          subtitle={`${sessionCount} session${sessionCount === 1 ? '' : 's'} ready for your calendar.`}
          showBack
        />
        <View className="px-4 pb-4">
          {pendingPlan.warnings.length > 0 && (
            <Card className="mb-4 py-3 border border-warning/30 bg-warning/5">
              <Text className="text-caption text-warning font-semibold mb-1">Review notes</Text>
              {pendingPlan.warnings.slice(0, 4).map((w) => (
                <Text key={`${w.line}-${w.message}`} className="text-caption text-text-secondary">
                  Line {w.line}: {w.message}
                </Text>
              ))}
            </Card>
          )}

          {previewSessions.map((session) => {
            const dayIndex = new Date(`${session.scheduled_date}T12:00:00`).getDay();
            const dayLabel = DAY_LABELS[dayIndex] ?? session.scheduled_date;
            const subtitle = getSessionSubtitle(session);

            return (
              <Card key={`${session.title}-${session.scheduled_date}-${session.original_plan_text}`} className="mb-3 py-3">
                <Text className="text-overline text-text-tertiary uppercase mb-1">{dayLabel}</Text>
                <Text className="text-body text-text-primary font-semibold">{session.title}</Text>
                {subtitle ? (
                  <Text className="text-caption text-text-secondary mt-1">{subtitle}</Text>
                ) : null}
              </Card>
            );
          })}
        </View>
      </ScrollView>

      <View className="px-4 pt-3 border-t border-border">
        <Button title={ONBOARDING_COPY.importReviewCta} onPress={handleApply} size="lg" />
      </View>
    </View>
  );
}

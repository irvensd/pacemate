import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import {
  useActiveTrainingPlan,
  useCurrentPlanPhase,
  useGeneratedSessions,
} from '@/hooks/useTrainingPlan';
import { useSoloRaceCycle } from '@/hooks/useTrainingMode';
import { formatReadableDate } from '@/lib/onboarding/dateFormat';
import { DAY_LABELS, STATION_LABELS } from '@/types';
import { getMondayWeekStart } from '@/lib/utils';

export default function Week1ReadyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useCurrentUser();
  const cycle = useSoloRaceCycle();
  const plan = useActiveTrainingPlan();
  const phase = useCurrentPlanPhase();
  const onboardingSoloRace = useAuthStore((s) => s.onboardingSoloRace);
  const weekStart = getMondayWeekStart();
  const sessions = useGeneratedSessions();

  const baselineIncluded =
    onboardingSoloRace.baselineChoice === 'week1_sessions' ||
    onboardingSoloRace.baselineChoice === 'add_now';

  const startPlan = () => {
    router.replace('/(onboarding)/accountability-setup');
  };

  const adjustSetup = () => {
    router.replace('/(onboarding)/event-setup');
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 mb-4">
        <Pressable
          onPress={adjustSetup}
          className="w-10 h-10 rounded-full bg-surface border border-border items-center justify-center mb-4"
        >
          <ChevronLeft size={22} color="#FFFFFF" />
        </Pressable>
        <Text className="text-title-lg text-text-primary font-bold mb-1">Week 1 is ready</Text>
        <Text className="text-body text-text-secondary">
          Your first week was built from your setup — not a placeholder.
        </Text>
      </View>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        <Card className="mb-3 py-4">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Event</Text>
          <Text className="text-body text-text-primary font-semibold">{cycle?.event_name ?? onboardingSoloRace.eventName}</Text>
          {cycle?.event_date && (
            <Text className="text-caption text-text-secondary mt-1">
              {formatReadableDate(cycle.event_date)}
            </Text>
          )}
        </Card>

        <Card className="mb-3 py-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Current phase</Text>
          <Text className="text-body text-text-primary font-semibold capitalize">
            {(phase ?? plan?.phase ?? 'foundation').replace(/_/g, ' ')}
          </Text>
          {plan?.goal_context_label ? (
            <Text className="text-caption text-accent mt-2">{plan.goal_context_label}</Text>
          ) : null}
        </Card>

        <Card className="mb-3 py-3">
          <Text className="text-overline text-text-tertiary uppercase mb-2">Week 1 sessions</Text>
          {sessions.length === 0 ? (
            <Text className="text-caption text-text-secondary">No sessions generated yet.</Text>
          ) : (
            sessions.map((session) => (
              <View key={session.id} className="py-2 border-b border-border last:border-b-0">
                <Text className="text-body text-text-primary font-medium">{session.title}</Text>
                <Text className="text-caption text-text-secondary mt-0.5">
                  {DAY_LABELS[new Date(session.scheduled_date).getDay()]} ·{' '}
                  {session.target_duration_minutes ?? '—'} min
                  {session.purpose?.toLowerCase().includes('baseline') ||
                  session.title.toLowerCase().includes('baseline')
                    ? ' · Baseline'
                    : ''}
                </Text>
              </View>
            ))
          )}
        </Card>

        <Card className="mb-3 py-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Weekly schedule</Text>
          <Text className="text-caption text-text-secondary">
            {onboardingSoloRace.trainingDaysPerWeek ?? 4} training days ·{' '}
            {(onboardingSoloRace.preferredTrainingDays ?? [])
              .map((d) => DAY_LABELS[d])
              .join(', ') || 'Flexible'}
          </Text>
          <Text className="text-caption text-text-secondary mt-1">
            Typical session: {onboardingSoloRace.sessionDurationPreference ?? '60'} min
          </Text>
        </Card>

        {baselineIncluded && (
          <Card className="mb-3 py-3 border border-accent/20 bg-accent-dim">
            <Text className="text-caption text-text-primary">
              Baseline sessions are included so Veyrivo can calibrate your starting point from real data.
            </Text>
          </Card>
        )}

        {onboardingSoloRace.stationFocus?.length ? (
          <Card className="mb-3 py-3">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Why this week</Text>
            <Text className="text-caption text-text-secondary">
              Built around your {onboardingSoloRace.trainingDaysPerWeek}-day schedule with focus on{' '}
              {onboardingSoloRace.stationFocus.map((s) => STATION_LABELS[s]).join(', ')}.
            </Text>
          </Card>
        ) : (
          <Card className="mb-3 py-3">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Why this week</Text>
            <Text className="text-caption text-text-secondary">
              Sessions match your availability, event timeline, and current starting point for {user?.first_name ?? 'you'}.
            </Text>
          </Card>
        )}
      </ScrollView>

      <View className="px-4 pt-3 border-t border-border" style={{ paddingBottom: insets.bottom + 12 }}>
        <Button title="Start My Plan" onPress={startPlan} size="lg" className="mb-2" />
        <Button title="Adjust My Setup" variant="outline" onPress={adjustSetup} size="lg" />
      </View>
    </View>
  );
}

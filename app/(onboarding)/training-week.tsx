import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { QuickAddRow } from '@/components/planner/QuickAddRow';
import { SessionCard } from '@/components/planner/SessionCard';
import { WorkoutSheet, type WorkoutFormData } from '@/components/planner/WorkoutSheet';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import type { PlannedSession } from '@/types';
import {
  formatDateKey,
  formatDayLabel,
  generateId,
  getMondayWeekStart,
  getWeekDays,
} from '@/lib/utils';
import {
  getDefaultWorkoutTitle,
  getQuickAddTypesForFormat,
  getPlanningProgress,
  getSummaryHeadline,
} from '@/lib/planner/helpers';
import { ONBOARDING_COPY } from '@/lib/onboarding/planCopy';
import { cn } from '@/lib/utils';
import type { WorkoutType } from '@/types';
import { DAY_LABELS } from '@/types';

const COMMITMENT_OPTIONS = [2, 3, 4, 5, 6] as const;

export default function OnboardingTrainingWeekScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const onboardingSoloRace = useAuthStore((s) => s.onboardingSoloRace);
  const setOnboardingCommitment = useAuthStore((s) => s.setOnboardingCommitment);
  const user = useCurrentUser();
  const weekStart = getMondayWeekStart();
  const weekDays = getWeekDays(weekStart);

  const [localSessions, setLocalSessions] = useState<PlannedSession[]>([]);

  const [weeklyTarget, setWeeklyTarget] = useState(
    onboardingSoloRace.trainingDaysPerWeek ?? 4
  );
  const [selectedDay, setSelectedDay] = useState(formatDateKey(weekStart));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editSessionId, setEditSessionId] = useState<string | null>(null);
  const [preselectedType, setPreselectedType] = useState<WorkoutType | undefined>();

  const quickAddTypes = getQuickAddTypesForFormat(onboardingSoloRace.eventFormat);

  const sessions = localSessions.filter(
    (s) =>
      s.profile_id === user?.id &&
      weekDays.some((d) => formatDateKey(d) === s.scheduled_date)
  );

  const plannedCount = sessions.filter((s) => s.status !== 'skipped').length;
  const progress = getPlanningProgress(plannedCount, weeklyTarget);

  const openEdit = (sessionId: string) => {
    setEditSessionId(sessionId);
    setSheetOpen(true);
  };

  const addMinimalSession = async (type: WorkoutType, dateKey: string) => {
    if (!user) return;
    const weeklyPlanId = generateId();

    setLocalSessions((prev) => [
      ...prev,
      {
        id: generateId(),
        profile_id: user.id,
        crew_id: null,
        solo_race_prep_cycle_id: null,
        weekly_plan_id: weeklyPlanId,
        title: getDefaultWorkoutTitle(type),
        workout_type: type,
        scheduled_date: dateKey,
        scheduled_time: null,
        target_duration_minutes: null,
        target_distance_meters: null,
        target_station: null,
        note: null,
        visibility: 'private',
        status: 'planned',
        completed_workout_id: null,
        skip_reason: null,
        plan_origin: 'manual',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);
  };

  const saveSession = async (form: WorkoutFormData) => {
    if (!user) return;
    const weeklyPlanId = generateId();

    if (editSessionId) {
      setLocalSessions((prev) =>
        prev.map((s) =>
          s.id === editSessionId
            ? {
                ...s,
                title: form.title,
                workout_type: form.workout_type,
                scheduled_date: form.scheduled_date,
                scheduled_time: form.scheduled_time || null,
                target_duration_minutes: form.target_duration_minutes
                  ? parseInt(form.target_duration_minutes, 10)
                  : null,
                target_distance_meters: form.target_distance_km
                  ? Math.round(parseFloat(form.target_distance_km) * 1000)
                  : null,
                note: form.note || null,
                visibility: form.visibility,
                updated_at: new Date().toISOString(),
              }
            : s
        )
      );
    } else {
      setLocalSessions((prev) => [
        ...prev,
        {
          id: generateId(),
          profile_id: user.id,
          crew_id: null,
          solo_race_prep_cycle_id: null,
          weekly_plan_id: weeklyPlanId,
          title: form.title,
          workout_type: form.workout_type,
          scheduled_date: form.scheduled_date,
          scheduled_time: form.scheduled_time || null,
          target_duration_minutes: form.target_duration_minutes
            ? parseInt(form.target_duration_minutes, 10)
            : null,
          target_distance_meters: form.target_distance_km
            ? Math.round(parseFloat(form.target_distance_km) * 1000)
            : null,
          target_station: null,
          note: form.note || null,
          visibility: form.visibility,
          status: 'planned',
          completed_workout_id: null,
          skip_reason: null,
          plan_origin: 'manual',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);
    }
    setSheetOpen(false);
    setEditSessionId(null);
  };

  const continueFlow = () => {
    setOnboardingCommitment({
      weeklyMinimumSessions: weeklyTarget,
      plannedDays: onboardingSoloRace.preferredTrainingDays ?? [1, 2, 4, 6],
    });
    router.replace('/(onboarding)/accountability-setup');
  };

  const daySessions = useMemo(
    () => sessions.filter((s) => s.scheduled_date === selectedDay),
    [sessions, selectedDay]
  );

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={ONBOARDING_COPY.simplePlanTitle}
          subtitle="Add lightweight sessions for the week — details are optional."
          showBack
        />
        <View className="px-4 pb-8">
          <Text className="text-caption text-text-secondary font-medium uppercase tracking-wider mb-2">
            {ONBOARDING_COPY.simplePlanCommitment}
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {COMMITMENT_OPTIONS.map((count) => (
              <Pressable
                key={count}
                onPress={() => setWeeklyTarget(count)}
                className={cn(
                  'px-4 py-2.5 rounded-lg border',
                  weeklyTarget === count ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                )}
              >
                <Text
                  className={cn(
                    'text-caption font-medium',
                    weeklyTarget === count ? 'text-accent' : 'text-text-secondary'
                  )}
                >
                  {count} sessions
                </Text>
              </Pressable>
            ))}
          </View>

          <Card className="mb-4 py-3">
            <Text className="text-body text-text-primary font-semibold">{getSummaryHeadline(plannedCount, weeklyTarget)}</Text>
            <View className="h-1.5 bg-surface-elevated rounded-full mt-2 overflow-hidden">
              <View className="h-full bg-accent rounded-full" style={{ width: `${progress}%` }} />
            </View>
          </Card>

          <Text className="text-caption text-text-secondary font-medium uppercase tracking-wider mb-2">
            Add to day
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
            <View className="flex-row gap-2">
              {weekDays.map((day, i) => {
                const key = formatDateKey(day);
                return (
                  <Pressable
                    key={key}
                    onPress={() => setSelectedDay(key)}
                    className={cn(
                      'px-3 py-2 rounded-lg border items-center min-w-[52px]',
                      selectedDay === key ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                    )}
                  >
                    <Text className={cn('text-caption font-semibold', selectedDay === key ? 'text-accent' : 'text-text-secondary')}>
                      {DAY_LABELS[i]}
                    </Text>
                    <Text className="text-overline text-text-tertiary">{formatDayLabel(day)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <QuickAddRow types={quickAddTypes} onSelect={(type) => addMinimalSession(type, selectedDay)} />

          {sessions.length === 0 ? (
            <Card className="py-8 mb-4 items-center">
              <Text className="text-body text-text-primary font-semibold mb-2">No sessions yet</Text>
              <Text className="text-caption text-text-secondary text-center">
                Tap a quick-add chip to drop a session on {formatDayLabel(new Date(`${selectedDay}T12:00:00`))}.
              </Text>
            </Card>
          ) : (
            <>
              {daySessions.length > 0 && (
                <Text className="text-caption text-text-tertiary mb-2 uppercase tracking-wider">
                  {formatDayLabel(new Date(`${selectedDay}T12:00:00`))}
                </Text>
              )}
              {daySessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  isOwner
                  onEdit={() => openEdit(session.id)}
                />
              ))}
              {sessions.filter((s) => s.scheduled_date !== selectedDay).map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  isOwner
                  onEdit={() => openEdit(session.id)}
                />
              ))}
            </>
          )}
        </View>
      </ScrollView>

      <View className="px-4 pt-3 border-t border-border">
        <Button title="Continue" onPress={continueFlow} size="lg" />
      </View>

      <WorkoutSheet
        visible={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setEditSessionId(null);
        }}
        onSave={saveSession}
        preselectedType={preselectedType}
        scheduledDate={selectedDay}
        mode={editSessionId ? 'edit' : 'add'}
        isSolo
      />
    </View>
  );
}

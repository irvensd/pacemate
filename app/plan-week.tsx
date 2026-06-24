import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { SessionCard } from '@/components/planner/SessionCard';
import { Button } from '@/components/ui/Button';
import { useSessionsQuery } from '@/hooks/queries/useSupabaseQueries';
import { useCurrentUser } from '@/hooks/useTeamData';
import {
  addWeeks,
  formatDateKey,
  formatDayLabel,
  getMondayWeekStart,
  getWeekDays,
  WEEKDAY_LABELS,
} from '@/lib/utils';

export default function PlanWeekScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const [weekStart, setWeekStart] = useState(getMondayWeekStart());
  const { data: sessions = [], isLoading } = useSessionsQuery(weekStart);
  const weekDays = getWeekDays(weekStart);

  const userSessions = useMemo(
    () => sessions.filter((s) => s.profile_id === user?.id),
    [sessions, user?.id]
  );

  const weekEnd = addWeeks(weekStart, 1);
  weekEnd.setDate(weekEnd.getDate() - 1);
  const weekLabel = `${formatDayLabel(weekStart)} – ${formatDayLabel(weekEnd)}`;

  if (isLoading) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Plan Your Week" showBack />
        <Text className="text-body text-text-secondary px-4">Loading your week…</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Plan Your Week" subtitle={weekLabel} showBack />

      <View className="flex-row items-center justify-between px-4 mb-4">
        <Pressable onPress={() => setWeekStart((prev) => addWeeks(prev, -1))} hitSlop={8}>
          <ChevronLeft size={24} color="#B8FF00" />
        </Pressable>
        <Text className="text-caption text-text-secondary">This week</Text>
        <Pressable onPress={() => setWeekStart((prev) => addWeeks(prev, 1))} hitSlop={8}>
          <ChevronRight size={24} color="#B8FF00" />
        </Pressable>
      </View>

      {userSessions.length === 0 ? (
        <EmptyState
          title="Your week is open"
          description="Check in to log a workout or review what is ahead."
          actionLabel="Check in"
          onAction={() => router.push('/check-in')}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          {weekDays.map((day) => {
            const dateKey = formatDateKey(day);
            const daySessions = userSessions.filter((s) => s.scheduled_date === dateKey);
            if (daySessions.length === 0) return null;
            return (
              <View key={dateKey} className="px-4 mb-4">
                <Text className="text-overline text-text-tertiary uppercase mb-2">
                  {WEEKDAY_LABELS[day.getDay()]}
                </Text>
                {daySessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    isOwner
                    onCheckIn={() => router.push('/check-in')}
                  />
                ))}
              </View>
            );
          })}
          <View className="px-4 pb-6">
            <Button title="Check in" variant="outline" onPress={() => router.push('/check-in')} />
          </View>
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

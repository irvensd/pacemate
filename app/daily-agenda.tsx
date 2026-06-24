import { useMemo } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SessionCard } from '@/components/planner/SessionCard';
import { useSessionsQuery } from '@/hooks/queries/useSupabaseQueries';
import { useCurrentUser } from '@/hooks/useTeamData';
import { formatDayLabel, parseDateKey } from '@/lib/utils';

export default function DailyAgendaScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const user = useCurrentUser();
  const dateKey = date ?? '';
  const { data: allSessions = [], isLoading, isError, refetch } = useSessionsQuery();

  const sessions = useMemo(() => {
    if (!dateKey) return [];
    return allSessions.filter((s) => {
      if (s.scheduled_date !== dateKey) return false;
      if (s.visibility === 'private' && s.profile_id !== user?.id) return false;
      return true;
    });
  }, [allSessions, dateKey, user?.id]);

  const label = dateKey ? formatDayLabel(parseDateKey(dateKey)) : 'Daily Agenda';

  if (isLoading) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title={label} subtitle="Crew agenda" showBack />
        <Text className="text-body text-text-secondary px-4">Loading…</Text>
      </ScreenContainer>
    );
  }

  if (isError) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title={label} subtitle="Crew agenda" showBack />
        <Text className="text-body text-text-secondary px-4">Could not load agenda.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title={label} subtitle="Crew agenda" showBack />

      {sessions.length === 0 ? (
        <Text className="text-body text-text-secondary px-4">No sessions planned for this day.</Text>
      ) : (
        sessions.map((s) => (
          <View key={s.id} className="px-4">
            <SessionCard session={s} isOwner={s.profile_id === user?.id} />
          </View>
        ))
      )}
    </ScreenContainer>
  );
}

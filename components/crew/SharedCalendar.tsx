import { View, Text, Pressable } from 'react-native';
import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { useSessionsQuery } from '@/hooks/queries/useSupabaseQueries';
import { useCurrentUser, useCrewMembers } from '@/hooks/useTeamData';
import { useSubscription } from '@/hooks/useSubscription';
import { getMemberColor, getSessionsForWeek } from '@/lib/crew/helpers';
import { formatDateKey, getMondayWeekStart, getWeekDays, WEEKDAY_LABELS } from '@/lib/utils';

type CalendarFilter = 'everyone' | 'me' | 'race_partners' | 'completed' | 'planned';

const ALL_FILTERS: { label: string; value: CalendarFilter; pro?: boolean }[] = [
  { label: 'Everyone', value: 'everyone' },
  { label: 'Me', value: 'me' },
  { label: 'Race Partners', value: 'race_partners', pro: true },
  { label: 'Completed', value: 'completed', pro: true },
  { label: 'Planned', value: 'planned', pro: true },
];

export function SharedCalendar() {
  const router = useRouter();
  const { data: appData } = useAppDataSnapshot();
  const { data: weekSessions = [] } = useSessionsQuery();
  const user = useCurrentUser();
  const members = useCrewMembers();
  const { hasFeature, openPaywall } = useSubscription();
  const [filter, setFilter] = useState<CalendarFilter>('everyone');
  const advancedFilters = hasFeature('advanced_calendar_filters');
  const filters = ALL_FILTERS.filter((f) => !f.pro || advancedFilters);

  const handleFilterSelect = (value: CalendarFilter) => {
    const meta = ALL_FILTERS.find((f) => f.value === value);
    if (meta?.pro && !advancedFilters) {
      openPaywall();
      return;
    }
    setFilter(value);
  };
  const weekStart = getMondayWeekStart();
  const weekDays = getWeekDays(weekStart);

  const sessions = useMemo(() => {
    if (!appData) return weekSessions;
    return getSessionsForWeek(appData, weekStart);
  }, [appData, weekStart, weekSessions]);

  const filteredSessions = useMemo(() => {
    if (!appData || !user) return sessions;
    const racePartnerIds = appData.racePartnerPair
      ? [appData.racePartnerPair.athlete_one_profile_id, appData.racePartnerPair.athlete_two_profile_id]
      : [];
    return sessions.filter((s) => {
      if (s.visibility === 'private' && s.profile_id !== user.id) return false;
      if (filter === 'me') return s.profile_id === user.id;
      if (filter === 'race_partners') return racePartnerIds.includes(s.profile_id);
      if (filter === 'completed') return s.status === 'completed';
      if (filter === 'planned') return s.status === 'planned';
      return true;
    });
  }, [sessions, filter, user, appData]);

  if (!appData || !user) return null;

  return (
    <Card className="mb-4">
      <ScrollableFilters filters={filters} active={filter} onSelect={handleFilterSelect} />

      <View className="flex-row justify-between mb-2 mt-3">
        {WEEKDAY_LABELS.map((d) => (
          <Text key={d} className="text-caption text-text-tertiary flex-1 text-center">{d}</Text>
        ))}
      </View>

      <View className="flex-row justify-between mb-3">
        {weekDays.map((day, i) => {
          const dateKey = formatDateKey(day);
          const daySessions = filteredSessions.filter((s) => s.scheduled_date === dateKey);
          const planned = daySessions.filter((s) => s.status === 'planned').length;
          const completed = daySessions.filter((s) => s.status === 'completed').length;
          const memberIds = [...new Set(daySessions.map((s) => s.profile_id))];

          let statusLabel = '';
          if (daySessions.length === 0) statusLabel = '';
          else if (completed === daySessions.length) statusLabel = '✓';
          else if (planned > 0 && completed === 0) statusLabel = '·';

          return (
            <Pressable
              key={dateKey}
              onPress={() => router.push({ pathname: '/daily-agenda', params: { date: dateKey } })}
              className="flex-1 items-center py-2"
            >
              <Text className="text-caption text-text-secondary mb-1">{day.getDate()}</Text>
              <View className="flex-row flex-wrap justify-center gap-0.5 min-h-[12px] mb-1">
                {memberIds.slice(0, 4).map((pid, idx) => (
                  <View
                    key={pid}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: getMemberColor(appData, pid, user.id, idx) }}
                  />
                ))}
              </View>
              {daySessions.length > 0 && (
                <Text className="text-overline text-text-tertiary">{completed}/{daySessions.length}</Text>
              )}
              {statusLabel ? (
                <Text className="text-overline text-accent">{statusLabel}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <View className="flex-row flex-wrap gap-3 border-t border-border pt-3">
        {members.slice(0, 6).map((m, idx) => (
          <View key={m.id} className="flex-row items-center gap-1.5">
            <View
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: getMemberColor(appData, m.id, user.id, idx) }}
            />
            <Text className="text-caption text-text-secondary">{m.first_name}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

function ScrollableFilters({
  filters,
  active,
  onSelect,
}: {
  filters: { label: string; value: CalendarFilter }[];
  active: CalendarFilter;
  onSelect: (v: CalendarFilter) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {filters.map((f) => (
        <Pressable
          key={f.value}
          onPress={() => onSelect(f.value)}
          className={`px-3 py-1.5 rounded-full border ${
            active === f.value ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
          }`}
        >
          <Text className={`text-caption ${active === f.value ? 'text-accent font-semibold' : 'text-text-tertiary'}`}>
            {f.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

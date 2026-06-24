import { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useDaysUntilRace, useSoloRaceCycle } from '@/hooks/useTrainingMode';
import { useSessionsQuery } from '@/hooks/queries/useSupabaseQueries';
import { useSubscription } from '@/hooks/useSubscription';
import { ScreenContainer, SectionHeader } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryState } from '@/components/ui/QueryState';
import { FeatureGate } from '@/components/subscription/FeatureGate';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RaceCycleSwitcher } from '@/components/home/RaceCycleSwitcher';
import { categoryFromLegacyEventType, getEventTerminology } from '@/lib/onboarding/eventLabels';
import { getCapabilitiesFromSoloEventType } from '@/lib/onboarding/eventCapabilities';
import { type StationName, STATION_LABELS } from '@/types';

const SOLO_STATIONS: StationName[] = [
  'ski_erg',
  'sled_push',
  'sled_pull',
  'burpee_broad_jumps',
  'row',
  'farmers_carry',
  'sandbag_lunges',
  'wall_balls',
];

export function SoloStrategyScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const cycle = useSoloRaceCycle();
  const daysOut = useDaysUntilRace();
  const { isLoading, isError, refetch } = useSessionsQuery();
  const { hasFeature } = useSubscription();
  const [scoreStation, setScoreStation] = useState<StationName | null>(null);

  const terminology = getEventTerminology(
    categoryFromLegacyEventType(cycle?.event_type ?? 'hybrid_singles'),
    !!cycle?.event_date
  );

  const stationViews = useMemo(() => SOLO_STATIONS, []);

  if (!cycle) {
    return (
      <ScreenContainer>
        <ScreenHeader title={terminology.strategyTitle} subtitle={terminology.strategySubtitle} />
        <EmptyState
          title="Your week is open."
          description="Set up a race prep cycle to build your strategy and training calendar."
          actionLabel="Start with a Veyrivo Plan"
          onAction={() => router.push('/(onboarding)/event-setup')}
        />
      </ScreenContainer>
    );
  }

  const caps = getCapabilitiesFromSoloEventType(cycle.event_type);

  return (
    <ScreenContainer>
      <ScreenHeader
        title={terminology.strategyTitle}
        subtitle={
          cycle.event_date && daysOut !== null
            ? `${daysOut} days to ${cycle.event_name}`
            : cycle.event_name
        }
      />
      <RaceCycleSwitcher />

      <QueryState isLoading={isLoading} isError={isError} onRetry={() => refetch()}>
        {!caps.raceStrategy ? (
          <Card className="py-5 mt-4">
            <Text className="text-body text-text-primary font-semibold mb-2">
              Strategy not available for this event
            </Text>
            <Text className="text-caption text-text-secondary">
              Station splits and race-day strategy are built for hybrid events. Focus on your training plan for this
              race.
            </Text>
            <Button title="Open My Training Plan" className="mt-4" onPress={() => router.push('/plan-week')} />
          </Card>
        ) : (
          <>
            <SectionHeader title="Station focus" />
            <FeatureGate feature="station_splits">
              {stationViews.map((station) => (
                <Card key={station} className="mb-3">
                  <Text className="text-title text-text-primary font-semibold">
                    {STATION_LABELS[station]}
                  </Text>
                  <Text className="text-caption text-text-secondary mt-1">
                    Log a baseline score to unlock split recommendations.
                  </Text>
                  {hasFeature('station_splits') && (
                    <Button
                      title="Log score"
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onPress={() => setScoreStation(station)}
                    />
                  )}
                </Card>
              ))}
            </FeatureGate>
          </>
        )}
      </QueryState>

      {scoreStation && (
        <View />
      )}
    </ScreenContainer>
  );
}

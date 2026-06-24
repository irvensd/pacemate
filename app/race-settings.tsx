import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTeam } from '@/hooks/useTeamData';
import { useIsSoloTraining, useSoloRaceCycle, useSoloRaceCycles } from '@/hooks/useTrainingMode';
import { useSubscription } from '@/hooks/useSubscription';
import { useAuthStore } from '@/store/authStore';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FeatureGate } from '@/components/subscription/FeatureGate';
import { formatDuration } from '@/lib/utils';
import { formatReadableDate } from '@/lib/onboarding/dateFormat';
import { SOLO_EVENT_TYPE_LABELS } from '@/types';
import { cn } from '@/lib/utils';
import { canSwitchRaceCycles } from '@/lib/subscription/features';

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Card className="mb-3">
      <Text className="text-caption text-text-tertiary uppercase mb-1">{label}</Text>
      <Text className="text-body-lg text-text-primary">{value}</Text>
    </Card>
  );
}

export default function RaceSettingsScreen() {
  const router = useRouter();
  const team = useTeam();
  const isSolo = useIsSoloTraining();
  const cycle = useSoloRaceCycle();
  const cycles = useSoloRaceCycles();
  const { hasFeature, openPaywall, plan } = useSubscription();
  const startNewRaceCycle = useAuthStore((s) => s.startNewRaceCycle);
  const switchActiveRaceCycle = useAuthStore((s) => s.switchActiveRaceCycle);
  const deleteRaceCycle = useAuthStore((s) => s.deleteRaceCycle);

  const handleStartAnother = async () => {
    if (cycles.length >= 1 && !hasFeature('race_cycles')) {
      openPaywall();
      return;
    }
    const started = await startNewRaceCycle();
    if (!started) {
      openPaywall();
      return;
    }
    router.push('/(onboarding)/event-setup');
  };

  const handleSwitchCycle = async (cycleId: string) => {
    if (cycleId === cycle?.id) return;
    if (!canSwitchRaceCycles(plan, cycles.length)) return;
    await switchActiveRaceCycle(cycleId);
  };

  const confirmDeleteCycle = (target: { id: string; event_name: string }) => {
    Alert.alert(
      'Delete Race?',
      `Remove "${target.event_name}" and all of its training data? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteRaceCycle(target.id),
        },
      ]
    );
  };

  if (isSolo && !cycle) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Race Settings" subtitle="Manage your event details" showBack />
        <Card className="py-6 mb-4">
          <Text className="text-body text-text-primary font-semibold mb-2">No active race cycle</Text>
          <Text className="text-caption text-text-secondary mb-4">
            Set up your first event to start tracking training and race prep.
          </Text>
          <Button title="Set Up My Event" onPress={handleStartAnother} />
        </Card>
      </ScreenContainer>
    );
  }

  if (isSolo && cycle) {
    const canMultiRace = hasFeature('race_cycles');
    const showCycleSwitcher = canSwitchRaceCycles(plan, cycles.length);

    return (
      <ScreenContainer noSafeTop>
        <ScrollView showsVerticalScrollIndicator={false}>
          <ScreenHeader title="Race Settings" subtitle="Manage your event details" showBack />

          <Card className="mb-3 border border-accent/20 bg-accent-dim">
            <Text className="text-overline text-accent uppercase mb-1">Active Cycle</Text>
            <Text className="text-title text-text-primary font-semibold">{cycle.event_name}</Text>
            <Text className="text-caption text-text-secondary mt-1">
              {SOLO_EVENT_TYPE_LABELS[cycle.event_type]}
            </Text>
          </Card>

          <DetailRow
            label="Event Date"
            value={cycle.event_date ? formatReadableDate(cycle.event_date) : 'No date set'}
          />
          {cycle.event_city ? <DetailRow label="Location" value={cycle.event_city} /> : null}
          {cycle.goal_finish_time_seconds ? (
            <Card className="mb-3">
              <Text className="text-caption text-text-tertiary uppercase mb-1">Goal Time</Text>
              <Text className="text-body-lg text-accent font-semibold">
                {formatDuration(cycle.goal_finish_time_seconds)}
              </Text>
            </Card>
          ) : null}
          {cycle.projected_finish_time_seconds ? (
            <Card className="mb-3">
              <Text className="text-caption text-text-tertiary uppercase mb-1">Projected Time</Text>
              <Text className="text-body-lg text-warning font-semibold">
                {formatDuration(cycle.projected_finish_time_seconds)}
              </Text>
            </Card>
          ) : null}

          {showCycleSwitcher && (
            <View className="mb-4">
              <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
                Your Race Cycles
              </Text>
              {cycles.map((c) => {
                const isActive = c.id === cycle.id;
                return (
                  <Card
                    key={c.id}
                    className={cn('mb-2 py-3', isActive && 'border-accent/40 bg-accent-dim')}
                  >
                    <Pressable onPress={() => handleSwitchCycle(c.id)}>
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1 mr-3">
                          <Text
                            className={cn(
                              'text-body font-semibold',
                              isActive ? 'text-accent' : 'text-text-primary'
                            )}
                          >
                            {c.event_name}
                          </Text>
                          <Text className="text-caption text-text-secondary mt-0.5">
                            {c.event_date ? formatReadableDate(c.event_date) : 'Flexible plan'} ·{' '}
                            {c.status === 'active' ? 'Active' : 'Archived'}
                          </Text>
                        </View>
                        {isActive && (
                          <Text className="text-caption text-accent font-semibold">Current</Text>
                        )}
                      </View>
                    </Pressable>
                    <Button
                      title="Delete Race"
                      variant="ghost"
                      size="sm"
                      className="mt-2 self-start -ml-2"
                      textClassName="text-danger"
                      onPress={() => confirmDeleteCycle(c)}
                    />
                  </Card>
                );
              })}
            </View>
          )}

          {!showCycleSwitcher && (
            <Card className="mb-4">
              <Text className="text-body text-text-secondary mb-3">
                {canMultiRace
                  ? 'You have one race cycle. Start another when you are ready for your next event.'
                  : 'Free includes one race at a time. Upgrade to Pro to prepare for multiple races.'}
              </Text>
              <Button
                title="Delete This Race"
                variant="outline"
                onPress={() => confirmDeleteCycle(cycle)}
                className="border-danger/40"
                textClassName="text-danger"
              />
            </Card>
          )}

          <Text className="text-caption text-text-tertiary text-center mb-4">
            Full race editing will sync when Supabase is connected.
          </Text>

          <FeatureGate
            feature="race_cycles"
            lockedTitle="Start Another Race Cycle"
            lockedDescription="Prepare for multiple races without losing your training data. Pro unlocks unlimited race prep cycles."
          >
            <Card className="mb-4">
              <Text className="text-title text-text-primary font-semibold mb-1">Race Prep Cycles</Text>
              <Text className="text-body text-text-secondary mb-3">
                {cycles.length === 1
                  ? `You have 1 active cycle for ${cycle.event_name}. Start another when you're ready for your next event.`
                  : `You have ${cycles.length} race cycles. Switch between them above or start a new one.`}
              </Text>
              <Button title="Start Another Race Cycle" variant="outline" onPress={handleStartAnother} />
            </Card>
          </FeatureGate>

          <Button title="Done" variant="outline" onPress={() => router.back()} className="mb-6" />
        </ScrollView>
      </ScreenContainer>
    );
  }

  if (!team) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Race Settings" subtitle="Manage your event details" showBack />
        <Card className="py-6">
          <Text className="text-body text-text-secondary text-center">
            No race or crew data available yet.
          </Text>
        </Card>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer noSafeTop>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Race Settings" subtitle="Manage your crew event details" showBack />

        <DetailRow label="Event" value={team.race_name} />
        <DetailRow label="Team" value={team.name} />
        <DetailRow label="Race Date" value={team.race_date} />
        <DetailRow label="Location" value={team.race_city} />
        <Card className="mb-3">
          <Text className="text-caption text-text-tertiary uppercase mb-1">Goal Time</Text>
          <Text className="text-body-lg text-accent font-semibold">
            {formatDuration(team.goal_finish_time_seconds)}
          </Text>
        </Card>
        <Card className="mb-6">
          <Text className="text-caption text-text-tertiary uppercase mb-1">Projected Time</Text>
          <Text className="text-body-lg text-warning font-semibold">
            {formatDuration(team.projected_finish_time_seconds)}
          </Text>
        </Card>

        <Text className="text-caption text-text-tertiary text-center mb-4">
          Editing race details will be available with Supabase sync.
        </Text>

        <Button title="Done" variant="outline" onPress={() => router.back()} className="mb-6" />
      </ScrollView>
    </ScreenContainer>
  );
}

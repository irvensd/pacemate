import { useState, useMemo } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser, usePartner, useTeam } from '@/hooks/useTeamData';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { ScreenContainer, SectionHeader } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StationCard, StrategyExportCard } from '@/components/strategy/StationCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { STATION_LABELS, type StationName, type ConfidenceLevel } from '@/types';
import { formatDuration } from '@/lib/utils';
import { DEMO_USER_ID } from '@/lib/demo/seed';

const STATIONS: StationName[] = [
  'running', 'ski_erg', 'sled_push', 'sled_pull', 'burpee_broad_jumps',
  'row', 'farmers_carry', 'sandbag_lunges', 'wall_balls',
];

function getConfidence(score: number | undefined, type: string): ConfidenceLevel {
  if (!score) return 'developing';
  if (type === 'reps') {
    if (score >= 70) return 'strong';
    if (score >= 45) return 'developing';
    return 'needs_work';
  }
  if (score <= 100) return 'strong';
  if (score <= 115) return 'developing';
  return 'needs_work';
}

function formatScore(score: { score_value: number; unit: string } | undefined): string {
  if (!score) return 'No data yet';
  if (score.unit === 'sec/km') {
    const m = Math.floor(score.score_value / 60);
    const s = score.score_value % 60;
    return `${m}:${String(s).padStart(2, '0')}/km`;
  }
  if (score.unit === 'sec/500m') {
    const m = Math.floor(score.score_value / 60);
    const s = score.score_value % 60;
    return `${m}:${String(s).padStart(2, '0')}/500m`;
  }
  if (score.unit === 'unbroken') return `${score.score_value} unbroken`;
  if (score.unit === 'sec') return `${score.score_value}s`;
  return `${score.score_value} ${score.unit}`;
}

export default function StrategyScreen() {
  const router = useRouter();
  const demoState = useAuthStore((s) => s.demoState);
  const updateDemoState = useAuthStore((s) => s.updateDemoState);
  const user = useCurrentUser();
  const partner = usePartner();
  const team = useTeam();
  const isPro = useSubscriptionStore((s) => s.isPro);
  const [editingSplit, setEditingSplit] = useState<StationName | null>(null);

  const strategy = demoState?.raceStrategy;
  const splits = demoState?.strategySplits ?? [];

  const stationViews = useMemo(() => {
    if (!demoState || !user || !partner) return [];
    return STATIONS.map((station) => {
      const split = splits.find((s) => s.station_name === station);
      const userScore = demoState.stationScores
        .filter((s) => s.station_name === station && s.profile_id === user.id)
        .sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())[0];
      const partnerScore = demoState.stationScores
        .filter((s) => s.station_name === station && s.profile_id === partner.id)
        .sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())[0];

      const userConf = getConfidence(userScore?.score_value, userScore?.score_type ?? '');
      const partnerConf = getConfidence(partnerScore?.score_value, partnerScore?.score_type ?? '');

      const aPct = split?.partner_a_percentage ?? 50;
      const bPct = split?.partner_b_percentage ?? 50;
      const strongerIsUser = userConf === 'strong' && partnerConf !== 'strong';

      return {
        station,
        yourConfidence: userConf,
        partnerConfidence: partnerConf,
        yourRecent: formatScore(userScore),
        partnerRecent: formatScore(partnerScore),
        recommendation: split?.notes ?? (strongerIsUser
          ? `You should handle ${aPct}% while ${partner.first_name} takes controlled sets.`
          : `${partner.first_name} should lead this station at ${bPct}%.`),
        partnerAPct: aPct,
        partnerBPct: bPct,
      };
    });
  }, [demoState, user, partner, splits]);

  if (!demoState || !user || !partner || !team || !strategy) return null;

  if (!isPro()) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Race Strategy" subtitle="Your team's competitive edge" />
        <Card variant="elevated" className="items-center py-10 mt-4">
          <Lock size={32} color="#B8FF00" />
          <Text className="text-title text-text-primary font-semibold mt-4 mb-2">Advanced Strategy</Text>
          <Text className="text-body text-text-secondary text-center mb-6 px-4">
            Unlock station splits, race-day planning, and performance recommendations with PaceMate Pro.
          </Text>
          <Button title="Upgrade to Pro" onPress={() => router.push('/paywall')} />
        </Card>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Race Strategy" subtitle={`${team.race_name} game plan`} />

      <SectionHeader title="Station Breakdown" />
      {stationViews.map((s) => (
        <StationCard
          key={s.station}
          stationName={s.station}
          yourConfidence={s.yourConfidence}
          partnerConfidence={s.partnerConfidence}
          yourRecent={s.yourRecent}
          partnerRecent={s.partnerRecent}
          recommendation={s.recommendation}
          partnerAPct={s.partnerAPct}
          partnerBPct={s.partnerBPct}
          partnerAName={user.first_name}
          partnerBName={partner.first_name}
        />
      ))}

      <SectionHeader title="Race Day Plan" />
      <Card className="mb-3">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Running Pace</Text>
        <Text className="text-body text-text-primary">{strategy.running_pace_target}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Handoff Notes</Text>
        <Text className="text-body text-text-primary">{strategy.handoff_notes}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Fueling</Text>
        <Text className="text-body text-text-primary">{strategy.fueling_notes}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Warm-up</Text>
        <Text className="text-body text-text-primary">{strategy.warmup_notes}</Text>
      </Card>
      <Card className="mb-3">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Gear</Text>
        <Text className="text-body text-text-primary">{strategy.gear_notes}</Text>
      </Card>
      <Card className="mb-6">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Mental Reminders</Text>
        <Text className="text-body text-text-primary">{strategy.mental_notes}</Text>
      </Card>

      <SectionHeader title="Strategy Summary" />
      <StrategyExportCard
        teamName={team.name}
        raceName={team.race_name}
        raceDate={team.race_date}
        goalTime={formatDuration(team.goal_finish_time_seconds)}
        stations={splits.map((s) => ({
          name: STATION_LABELS[s.station_name],
          splitA: s.partner_a_percentage,
          splitB: s.partner_b_percentage,
        }))}
      />
    </ScreenContainer>
  );
}

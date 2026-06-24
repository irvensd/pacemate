import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, SectionHeader, MetricTile } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FeatureGate } from '@/components/subscription/FeatureGate';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { useCurrentUser, useCrewMembers } from '@/hooks/useTeamData';
import { useIsSoloTraining } from '@/hooks/useTrainingMode';
import { buildWeeklyReview } from '@/lib/weeklyReview';
import { buildSoloWeeklyReview } from '@/lib/solo/weeklyReview';

export default function WeeklyReviewScreen() {
  const router = useRouter();
  const { data: appData, isLoading, isError, refetch } = useAppDataSnapshot();
  const user = useCurrentUser();
  const members = useCrewMembers();
  const isSolo = useIsSoloTraining();

  if (isLoading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Review This Week" showBack />
        <Text className="text-body text-text-secondary px-4">Loading…</Text>
      </ScreenContainer>
    );
  }

  if (isError || !appData || !user) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Review This Week" showBack />
        <Text className="text-body text-text-secondary px-4">Could not load weekly review.</Text>
      </ScreenContainer>
    );
  }

  if (isSolo) {
    const review = buildSoloWeeklyReview(appData, user.id);
    return (
      <ScreenContainer>
        <ScreenHeader title="Review This Week" subtitle={review.weekLabel} showBack />
        <View className="flex-row gap-2 mb-4">
          <MetricTile label="Planned" value={review.planned} />
          <MetricTile label="Completed" value={review.completed} accent />
        </View>
        <View className="flex-row gap-2 mb-6">
          <MetricTile label="Missed" value={review.missed} />
          <MetricTile label="Completion" value={`${review.completionPct}%`} accent />
        </View>
        {review.moved > 0 && (
          <Card className="mb-3">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Moved sessions</Text>
            <Text className="text-body text-text-primary">{review.moved} rescheduled this week</Text>
          </Card>
        )}
        {review.mostFrequentType && (
          <Card className="mb-3">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Most frequent</Text>
            <Text className="text-body text-text-primary">{review.mostFrequentType}</Text>
          </Card>
        )}
        <Card className="mb-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Station scores logged</Text>
          <Text className="text-body text-text-primary">{review.stationScoresLogged}</Text>
        </Card>
        <Card variant="secondary" className="mb-6">
          <Text className="text-overline text-secondary uppercase mb-2">Next week</Text>
          <Text className="text-body text-text-primary leading-6">{review.recommendation}</Text>
        </Card>
        <Button title="Plan Next Week" onPress={() => router.push('/plan-week')} />
      </ScreenContainer>
    );
  }

  const review = buildWeeklyReview(appData, user.id, members);
  const completionPct =
    review.userPlanned > 0 ? Math.round((review.userCompleted / review.userPlanned) * 100) : 0;
  const crewCompletionPct =
    review.crewPlanned > 0 ? Math.round((review.crewCompleted / review.crewPlanned) * 100) : 0;

  return (
    <ScreenContainer>
      <ScreenHeader title="Review This Week" subtitle={review.weekLabel} showBack />
      <View className="flex-row gap-2 mb-4">
        <MetricTile label="You planned" value={review.userPlanned} />
        <MetricTile label="You completed" value={review.userCompleted} accent />
      </View>
      <View className="flex-row gap-2 mb-4">
        <MetricTile label="Your completion" value={`${completionPct}%`} accent />
        <MetricTile label="Crew completion" value={`${crewCompletionPct}%`} />
      </View>
      <View className="flex-row gap-2 mb-6">
        <MetricTile label="Crew planned" value={review.crewPlanned} />
        <MetricTile label="Crew completed" value={review.crewCompleted} accent />
      </View>
      {review.missedOrMoved > 0 && (
        <Card className="mb-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Missed or moved</Text>
          <Text className="text-body text-text-primary">{review.missedOrMoved} sessions adjusted this week</Text>
        </Card>
      )}
      <FeatureGate feature="weekly_review_advanced">
        {review.mostConsistent && (
          <Card className="mb-3">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Most consistent</Text>
            <Text className="text-body text-text-primary">
              {review.mostConsistent.name} — {review.mostConsistent.count} sessions completed
            </Text>
          </Card>
        )}
        <Card variant="secondary" className="mb-6">
          <Text className="text-overline text-secondary uppercase mb-2">Next week readiness</Text>
          <Text className="text-body text-text-primary leading-6">{review.recommendation}</Text>
        </Card>
      </FeatureGate>
      <Button title="Plan Next Week" onPress={() => router.push('/plan-week')} />
    </ScreenContainer>
  );
}

import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import {
  useCurrentUser,
  useUserCommitment,
  useHasPlannedWeek,
  useUserPlannedSessions,
} from '@/hooks/useTeamData';
import {
  useRaceContext,
  useDaysUntilRace,
  useSoloRaceCycle,
} from '@/hooks/useTrainingMode';
import { useDashboardQuery } from '@/hooks/queries/useSupabaseQueries';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { HomeScreenSkeleton } from '@/components/ui/Skeleton';
import { CountdownCard } from '@/components/home/CountdownCard';
import { SoloPulseCard } from '@/components/home/SoloPulseCard';
import { SoloCommitmentCard } from '@/components/home/SoloCommitmentCard';
import { FocusCard } from '@/components/home/FocusCard';
import { ActivityPreview } from '@/components/activity/ActivityItem';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { calculateReadiness } from '@/lib/readiness';
import { getGreeting } from '@/lib/utils';
import { getSoloPulse, getSoloWeeklyFocus } from '@/lib/solo/focus';
import {
  useIsGeneratedPlan,
  useTodaySession,
  usePlanInsight,
  useActiveTrainingPlan,
  useCurrentPlanPhase,
} from '@/hooks/useTrainingPlan';
import { GeneratedTrainingCard } from '@/components/home/GeneratedTrainingCard';
import { GeneratedPlanInsightCard } from '@/components/home/GeneratedPlanInsightCard';
import { RaceCycleSwitcher } from '@/components/home/RaceCycleSwitcher';
import { categoryFromLegacyEventType, getEventTerminology } from '@/lib/onboarding/eventLabels';

function FinishSetupCard({
  firstName,
  onContinue,
  onAddWorkout,
}: {
  firstName?: string;
  onContinue: () => void;
  onAddWorkout: () => void;
}) {
  return (
    <>
      <ScreenHeader
        title={firstName ? `Welcome, ${firstName}` : 'Welcome'}
        subtitle="Your account is ready"
        showNotifications
        large
      />
      <Card className="mb-4 py-4 border-accent/30 bg-accent-dim">
        <Text className="text-body text-text-primary font-semibold mb-1">
          Finish setting up Veyrivo
        </Text>
        <Text className="text-caption text-text-secondary mb-4">
          Choose your exact goal and create your first training commitment.
        </Text>
        <Button title="Continue Setup" onPress={onContinue} className="mb-2" />
        <Button title="Add a Workout" variant="outline" onPress={onAddWorkout} />
        <Text className="text-caption text-text-tertiary mt-4">
          You can explore the app now. Your full dashboard will appear once you add training.
        </Text>
      </Card>
    </>
  );
}

export default function HomeScreen() {
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);
  const trainingSetupStatus = useAuthStore((s) => s.trainingSetupStatus);
  const accountOnboardingStatus = useAuthStore((s) => s.accountOnboardingStatus);
  const onboardingProfile = useAuthStore((s) => s.onboardingProfile);
  const user = useCurrentUser();
  const raceContext = useRaceContext();
  const daysOut = useDaysUntilRace();
  const soloCycle = useSoloRaceCycle();
  const userCommitment = useUserCommitment();
  const hasPlannedWeek = useHasPlannedWeek();
  const userSessions = useUserPlannedSessions();
  const router = useRouter();
  const isGeneratedPlan = useIsGeneratedPlan();
  const todaySession = useTodaySession();
  const planInsight = usePlanInsight();
  const trainingPlan = useActiveTrainingPlan();
  const planPhase = useCurrentPlanPhase();
  const { data: dashboard, isLoading, isError, refetch } = useDashboardQuery();
  const { data: appData } = useAppDataSnapshot();

  const trainingIncomplete =
    !onboardingComplete &&
    accountOnboardingStatus === 'completed' &&
    trainingSetupStatus !== 'completed';
  const hasSessions = (userSessions?.length ?? 0) > 0 || Boolean(dashboard?.hasPlan);
  const showSetupCard = trainingIncomplete || (!hasSessions && !onboardingComplete);
  const firstName = user?.first_name || onboardingProfile.firstName;

  const openTrainingSetup = () => router.push('/(onboarding)/event-setup');

  return (
    <ScreenContainer>
      <QueryState
        isLoading={isLoading && !showSetupCard}
        isError={isError && !showSetupCard}
        onRetry={() => refetch()}
        errorMessage="Could not load dashboard."
        loadingFallback={
          <View>
            <HomeScreenSkeleton />
          </View>
        }
      >
        {showSetupCard ? (
          <FinishSetupCard
            firstName={firstName}
            onContinue={openTrainingSetup}
            onAddWorkout={() => router.push('/check-in')}
          />
        ) : null}

        {user && hasSessions ? (
          <>
            {!showSetupCard ? (
              <ScreenHeader
                title={`${getGreeting()}, ${user.first_name}`}
                subtitle={
                  soloCycle?.event_name
                    ? getEventTerminology(
                        categoryFromLegacyEventType(soloCycle.event_type),
                        !!soloCycle.event_date
                      ).showCountdown && soloCycle.event_date
                      ? `${daysOut ?? '—'} days to ${soloCycle.event_name}`
                      : soloCycle.event_name
                    : 'Solo training'
                }
                showNotifications
                large
              />
            ) : null}

            <RaceCycleSwitcher />

            {raceContext && daysOut !== null && (
              <CountdownCard
                race={raceContext}
                readiness={calculateReadiness(
                  user.id,
                  user.id,
                  appData?.workouts ?? [],
                  [],
                  userCommitment,
                  undefined,
                  daysOut
                )}
                days={daysOut}
                readinessLabel="Solo Ready"
              />
            )}

            {!hasPlannedWeek && !isGeneratedPlan && dashboard?.hasPlan && (
              <Button title="Plan This Week" onPress={() => router.push('/plan-week')} className="mb-3" />
            )}

            {todaySession && (
              <GeneratedTrainingCard
                session={todaySession}
                onMove={() => router.push('/plan-week')}
                onSkip={() => router.push('/plan-week')}
                onEdit={() =>
                  router.push({ pathname: '/session-details', params: { id: todaySession.id } })
                }
                onInviteAccountability={() => {}}
              />
            )}

            {isGeneratedPlan && !todaySession && userSessions.length > 0 && (
              <Card className="mb-4 py-3">
                <Text className="text-caption text-text-secondary">
                  No session scheduled today. Open My Training Plan to see what&apos;s next.
                </Text>
                <Button title="My Training Plan" onPress={() => router.push('/plan-week')} className="mt-3" />
              </Card>
            )}

            {isGeneratedPlan && userSessions.length > 0 && (
              <>
                <Card className="mb-3 py-3">
                  <Text className="text-overline text-text-tertiary uppercase mb-1">This Week&apos;s Plan</Text>
                  <Text className="text-body text-text-primary font-semibold capitalize">
                    {planPhase?.replace('_', ' ') ?? 'Foundation'} phase
                  </Text>
                  <Text className="text-caption text-text-secondary mt-1">
                    {userSessions.filter((s) => s.status === 'completed').length} completed ·{' '}
                    {userSessions.filter((s) => s.status === 'planned').length} planned
                  </Text>
                  {trainingPlan?.goal_context_label && (
                    <Text className="text-caption text-accent mt-2">{trainingPlan.goal_context_label}</Text>
                  )}
                </Card>
                <GeneratedPlanInsightCard message={planInsight ?? ''} />
              </>
            )}

            {(() => {
              const soloPulse = getSoloPulse({
                sessions: userSessions,
                workouts: appData?.workouts ?? [],
                cycleId: soloCycle?.id,
              });
              return (
                <SoloPulseCard
                  streak={soloPulse.streak}
                  sessionsThisWeek={soloPulse.sessionsThisWeek}
                  missedSessions={soloPulse.missedSessions}
                  completionRate={soloPulse.completionRate}
                />
              );
            })()}

            {!todaySession && (
              <SoloCommitmentCard
                session={null}
                onLogWorkout={() => router.push('/check-in')}
                onPlanWeek={() => router.push('/plan-week')}
              />
            )}

            <Button
              title="Review This Week"
              variant="outline"
              onPress={() => router.push('/weekly-review')}
              className="mb-4"
            />

            <FocusCard
              message={getSoloWeeklyFocus({
                sessions: userSessions,
                commitment: userCommitment,
                cycle: soloCycle,
              })}
              title="Your Focus This Week"
            />

            {appData && (
              <ActivityPreview items={appData.activityFeed} profiles={appData.profiles} />
            )}
          </>
        ) : null}

        {user && !hasSessions && !showSetupCard ? (
          <>
            <ScreenHeader
              title={`${getGreeting()}, ${user.first_name}`}
              subtitle="Solo training"
              showNotifications
              large
            />
            <Card className="mb-4 py-4">
              <Text className="text-body text-text-primary font-semibold mb-1">
                You have not built a plan yet.
              </Text>
              <Text className="text-caption text-text-secondary mb-4">
                Create your training plan to start tracking sessions and progress.
              </Text>
              <Button title="Create My Plan" onPress={openTrainingSetup} />
            </Card>
          </>
        ) : null}
      </QueryState>
    </ScreenContainer>
  );
}

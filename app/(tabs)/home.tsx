import { View, Text } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser, usePartner, useTeam, useUserCommitment, usePartnerCommitment } from '@/hooks/useTeamData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { HomeScreenSkeleton } from '@/components/ui/Skeleton';
import { CountdownCard } from '@/components/home/CountdownCard';
import { CommitmentCard } from '@/components/home/CommitmentCard';
import { TeamPulse } from '@/components/home/TeamPulse';
import { FocusCard } from '@/components/home/FocusCard';
import { ActivityPreview } from '@/components/activity/ActivityItem';
import { calculateReadiness, getWeeklyFocus } from '@/lib/readiness';
import { daysUntil, getGreeting, isThisWeek } from '@/lib/utils';
import { usePartnerId } from '@/hooks/useTeamData';

export default function HomeScreen() {
  const demoState = useAuthStore((s) => s.demoState);
  const user = useCurrentUser();
  const partner = usePartner();
  const team = useTeam();
  const userCommitment = useUserCommitment();
  const partnerCommitment = usePartnerCommitment();
  const partnerId = usePartnerId();

  if (!demoState || !user || !partner || !team) {
    return (
      <ScreenContainer noSafeTop>
        <HomeScreenSkeleton />
      </ScreenContainer>
    );
  }

  const readiness = calculateReadiness(
    user.id,
    partnerId,
    demoState.workouts,
    demoState.stationScores,
    userCommitment,
    partnerCommitment,
    daysUntil(team.race_date)
  );

  const focus = getWeeklyFocus(
    user.id,
    partnerId,
    demoState.workouts,
    demoState.stationScores,
    userCommitment,
    partnerCommitment
  );

  const userWorkouts = demoState.workouts.filter((w) => w.profile_id === user.id);
  const partnerWorkouts = demoState.workouts.filter((w) => w.profile_id === partner.id);

  const teamSessions = demoState.workouts.filter(
    (w) => !w.skipped && w.completed_at && isThisWeek(w.completed_at)
  ).length;

  const missedSessions = demoState.workouts.filter(
    (w) => w.skipped && isThisWeek(w.created_at)
  ).length;

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader
        title={`${getGreeting()}, ${user.first_name}`}
        subtitle={`${daysUntil(team.race_date)} days to ${team.race_name}`}
        showNotifications
        large
      />

      <CountdownCard team={team} readiness={readiness} />

      <CommitmentCard
        user={user}
        partner={partner}
        userCommitment={userCommitment}
        userWorkouts={userWorkouts}
        partnerWorkouts={partnerWorkouts}
      />

      <TeamPulse
        userStreak={readiness.streakDays}
        partnerStreak={readiness.partnerStreakDays}
        teamSessions={teamSessions}
        missedSessions={missedSessions}
        daysSinceReview={6}
      />

      <FocusCard message={focus} />

      <ActivityPreview items={demoState.activityFeed} profiles={demoState.profiles} />
    </ScreenContainer>
  );
}

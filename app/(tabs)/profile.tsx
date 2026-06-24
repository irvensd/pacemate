import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Settings, Bell, Crown, ChevronRight, LogOut, Trophy, Target, Flame, Sparkles,
} from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser, useUserCommitment } from '@/hooks/useTeamData';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { useSubscription } from '@/hooks/useSubscription';
import { isWithinFreeHistoryWindow } from '@/lib/subscription/history';
import { PlanBadge } from '@/components/subscription/ProBadge';
import { ScreenContainer, SectionHeader, MetricTile } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { QueryState } from '@/components/ui/QueryState';
import { calculateReadiness } from '@/lib/readiness';
import { isThisWeek } from '@/lib/utils';
import { STATION_LABELS, TRAINING_MODE_LABELS } from '@/types';
import { useRaceContext, useDaysUntilRace, useSoloRaceCycle } from '@/hooks/useTrainingMode';
import { getYearInMotionAvailability } from '@/lib/recaps';

export default function ProfileScreen() {
  const router = useRouter();
  const signOut = useAuthStore((s) => s.signOut);
  const user = useCurrentUser();
  const raceContext = useRaceContext();
  const soloCycle = useSoloRaceCycle();
  const daysOut = useDaysUntilRace() ?? 90;
  const userCommitment = useUserCommitment();
  const { data: appData, isLoading, isError, refetch } = useAppDataSnapshot();
  const { plan, isPro, hasFeature } = useSubscription();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  const userWorkouts =
    appData?.workouts.filter((w) => {
      if (w.profile_id !== user?.id) return false;
      if (soloCycle && w.solo_race_prep_cycle_id !== soloCycle.id) return false;
      if (hasFeature('full_history')) return true;
      return w.completed_at
        ? isWithinFreeHistoryWindow(w.completed_at)
        : isWithinFreeHistoryWindow(w.created_at);
    }) ?? [];

  const completed = userWorkouts.filter((w) => !w.skipped && w.completed_at);
  const missed = userWorkouts.filter((w) => w.skipped);
  const thisWeek = completed.filter((w) => w.completed_at && isThisWeek(w.completed_at));

  const readiness = user
    ? calculateReadiness(user.id, user.id, appData?.workouts ?? [], [], userCommitment, undefined, daysOut)
    : null;

  const yearInMotion = getYearInMotionAvailability();
  const eventName = raceContext?.race_name ?? soloCycle?.event_name ?? 'Race prep';

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Profile" />
      <QueryState isLoading={isLoading || !user} isError={isError} onRetry={refetch}>
        {user && (
          <>
            <View className="items-center mb-6">
              <Avatar name={`${user.first_name} ${user.last_name}`} uri={user.avatar_url} size="xl" />
              <Text className="text-title-lg text-text-primary font-bold mt-3">
                {user.first_name} {user.last_name}
              </Text>
              <Text className="text-body text-text-secondary">@{user.username} · {user.city}</Text>
              <View className="mt-2">
                <Badge label={user.experience_level} variant="accent" />
              </View>
            </View>

            <Card variant="elevated" className="mb-4">
              <Text className="text-overline text-text-tertiary uppercase mb-2">Current Event</Text>
              <Text className="text-title text-text-primary font-semibold">{eventName}</Text>
              <Text className="text-body text-text-secondary">
                {TRAINING_MODE_LABELS.solo}
                {raceContext?.race_date ? ` · ${daysOut} days out` : ''}
              </Text>
            </Card>

            {readiness && (
              <>
                <SectionHeader title="Athlete Snapshot" />
                <View className="flex-row flex-wrap gap-2 mb-4">
                  <MetricTile label="Readiness" value={`${readiness.score}%`} />
                  <MetricTile label="This Week" value={String(thisWeek.length)} />
                  <MetricTile label="Completed" value={String(completed.length)} />
                  <MetricTile label="Missed" value={String(missed.length)} />
                </View>
              </>
            )}

            {yearInMotion.isAvailable && (
              <Pressable onPress={() => router.push('/year-in-motion')}>
                <Card className="mb-3 flex-row items-center py-3.5">
                  <Sparkles size={18} color="#B8FF00" />
                  <Text className="text-body text-text-primary flex-1 ml-3">Your Year in Motion</Text>
                  <ChevronRight size={18} color="#636366" />
                </Card>
              </Pressable>
            )}

            <Pressable onPress={() => router.push('/race-settings')}>
              <Card className="mb-3 flex-row items-center py-3.5">
                <Target size={18} color="#636366" />
                <Text className="text-body text-text-primary flex-1 ml-3">Race Settings</Text>
                <ChevronRight size={18} color="#636366" />
              </Card>
            </Pressable>

            <Pressable onPress={() => router.push('/settings')}>
              <Card className="mb-3 flex-row items-center py-3.5">
                <Settings size={18} color="#636366" />
                <Text className="text-body text-text-primary flex-1 ml-3">Settings</Text>
                <ChevronRight size={18} color="#636366" />
              </Card>
            </Pressable>

            <Pressable onPress={() => router.push('/notifications')}>
              <Card className="mb-3 flex-row items-center py-3.5">
                <Bell size={18} color="#636366" />
                <Text className="text-body text-text-primary flex-1 ml-3">Notifications</Text>
                <ChevronRight size={18} color="#636366" />
              </Card>
            </Pressable>

            <Pressable onPress={() => router.push(isPro ? '/crew-plan' : '/paywall')}>
              <Card className="mb-3 flex-row items-center py-3.5">
                <Crown size={18} color="#636366" />
                <Text className="text-body text-text-primary flex-1 ml-3">
                  {isPro ? 'Subscription' : 'Upgrade to Pro'}
                </Text>
                <PlanBadge plan={plan} />
                <ChevronRight size={18} color="#636366" />
              </Card>
            </Pressable>

            <Button title="Sign Out" variant="outline" onPress={handleSignOut} className="mt-4" />
          </>
        )}
      </QueryState>
    </ScreenContainer>
  );
}

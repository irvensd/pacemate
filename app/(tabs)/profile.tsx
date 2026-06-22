import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Settings, Bell, Crown, ChevronRight, LogOut, Trophy, Target, Flame,
} from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useCurrentUser, useTeam, usePartnerId } from '@/hooks/useTeamData';
import { ScreenContainer, SectionHeader, MetricTile } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { calculateReadiness } from '@/lib/readiness';
import { daysUntil, isThisWeek } from '@/lib/utils';
import { STATION_LABELS } from '@/types';

export default function ProfileScreen() {
  const router = useRouter();
  const signOut = useAuthStore((s) => s.signOut);
  const demoState = useAuthStore((s) => s.demoState);
  const user = useCurrentUser();
  const team = useTeam();
  const partnerId = usePartnerId();
  const plan = useSubscriptionStore((s) => s.plan);
  const userCommitment = demoState?.commitments.find((c) => c.profile_id === user?.id);

  if (!demoState || !user || !team) return null;

  const readiness = calculateReadiness(
    user.id,
    partnerId,
    demoState.workouts,
    demoState.stationScores,
    userCommitment,
    demoState.commitments.find((c) => c.profile_id === partnerId),
    daysUntil(team.race_date)
  );

  const userWorkouts = demoState.workouts.filter((w) => w.profile_id === user.id);
  const completed = userWorkouts.filter((w) => !w.skipped && w.completed_at);
  const missed = userWorkouts.filter((w) => w.skipped);
  const thisWeek = completed.filter((w) => w.completed_at && isThisWeek(w.completed_at));

  const stationCounts: Record<string, number> = {};
  demoState.stationScores
    .filter((s) => s.profile_id === user.id)
    .forEach((s) => {
      stationCounts[s.station_name] = (stationCounts[s.station_name] ?? 0) + 1;
    });
  const bestStation = Object.entries(stationCounts).sort((a, b) => b[1] - a[1])[0];
  const focusStation = demoState.stationScores
    .filter((s) => s.profile_id === user.id && s.station_name === 'wall_balls')
    .sort((a, b) => a.score_value - b.score_value)[0];

  const menuItems = [
    { icon: Settings, label: 'Settings', route: '/settings' },
    { icon: Bell, label: 'Notifications', route: '/notifications' },
    { icon: Crown, label: plan === 'pro' ? 'Manage Subscription' : 'Upgrade to Pro', route: '/paywall' },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Profile" />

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
        <Text className="text-overline text-text-tertiary uppercase mb-2">Current Race</Text>
        <Text className="text-title text-text-primary font-semibold">{team.race_name}</Text>
        <Text className="text-body text-text-secondary">{team.name} · {daysUntil(team.race_date)} days out</Text>
      </Card>

      <SectionHeader title="Athlete Snapshot" />
      <View className="flex-row gap-2 mb-2">
        <MetricTile label="Weekly Avg" value={thisWeek.length} accent />
        <MetricTile label="Total Sessions" value={completed.length} />
      </View>
      <View className="flex-row gap-2 mb-4">
        <MetricTile label="Missed" value={missed.length} />
        <MetricTile label="Streak" value={`${readiness.streakDays}d`} />
      </View>

      <View className="flex-row gap-3 mb-6">
        <Card className="flex-1 flex-row items-center gap-2 py-3">
          <Trophy size={18} color="#B8FF00" />
          <View>
            <Text className="text-caption text-text-tertiary">Best Station</Text>
            <Text className="text-body text-text-primary font-semibold">
              {bestStation ? STATION_LABELS[bestStation[0] as keyof typeof STATION_LABELS] : '—'}
            </Text>
          </View>
        </Card>
        <Card className="flex-1 flex-row items-center gap-2 py-3">
          <Target size={18} color="#FFB020" />
          <View>
            <Text className="text-caption text-text-tertiary">Focus Area</Text>
            <Text className="text-body text-text-primary font-semibold">Wall Balls</Text>
          </View>
        </Card>
      </View>

      <SectionHeader title="Recent Achievements" />
      <Card className="mb-2 flex-row items-center gap-3 py-3">
        <Flame size={20} color="#B8FF00" />
        <Text className="text-body text-text-primary flex-1">14-day consistency streak</Text>
      </Card>
      <Card className="mb-6 flex-row items-center gap-3 py-3">
        <Trophy size={20} color="#4DA3FF" />
        <Text className="text-body text-text-primary flex-1">Completed weekly commitment 3 weeks in a row</Text>
      </Card>

      {menuItems.map((item) => (
        <Pressable key={item.route} onPress={() => router.push(item.route as never)}>
          <Card className="mb-2 flex-row items-center py-3.5">
            <item.icon size={20} color="#A1A1A6" />
            <Text className="text-body text-text-primary flex-1 ml-3">{item.label}</Text>
            <ChevronRight size={18} color="#636366" />
          </Card>
        </Pressable>
      ))}

      <Pressable onPress={handleSignOut} className="mt-4 mb-8">
        <Card className="flex-row items-center justify-center py-3.5 border-danger/30">
          <LogOut size={18} color="#FF453A" />
          <Text className="text-body text-danger font-medium ml-2">Sign Out</Text>
        </Card>
      </Pressable>
    </ScreenContainer>
  );
}

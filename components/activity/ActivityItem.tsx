import { View, Text, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { formatRelativeTime } from '@/lib/utils';
import type { ActivityFeedItem, Profile } from '@/types';
import { useRouter } from 'expo-router';

function getActivityMessage(item: ActivityFeedItem, profile: Profile | undefined): string {
  const name = profile?.first_name ?? 'Teammate';
  const meta = item.metadata;

  switch (item.activity_type) {
    case 'workout_completed':
      return `${name} completed ${meta.title ?? meta.workout_type ?? 'a workout'}.`;
    case 'workout_missed':
      return `${name} missed a ${meta.workout_type ?? 'workout'} session.`;
    case 'personal_best':
      return `${name} hit a new personal best!`;
    case 'station_score':
      return `${name} logged a ${meta.value ?? 'new'} ${meta.station ?? 'station'} time.`;
    case 'streak_milestone':
      return `Your team hit a ${meta.days ?? ''}-day consistency streak.`;
    case 'partner_nudge':
      return `${name}: "${meta.message ?? 'Sent a nudge'}"`;
    case 'strategy_note':
      return `${name} updated the race strategy.`;
    case 'weekly_commitment_met':
      return String(meta.message ?? `${name} met their weekly commitment.`);
    case 'countdown_milestone':
      return `${meta.days ?? ''} days until race day!`;
    default:
      return `${name} shared an update.`;
  }
}

interface ActivityPreviewProps {
  items: ActivityFeedItem[];
  profiles: Profile[];
}

export function ActivityPreview({ items, profiles }: ActivityPreviewProps) {
  const router = useRouter();
  const preview = items.slice(0, 3);

  return (
    <View>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-title text-text-primary font-semibold">Recent Activity</Text>
        <Pressable onPress={() => router.push('/(tabs)/activity')} className="flex-row items-center">
          <Text className="text-body text-accent mr-1">See all</Text>
          <ChevronRight size={16} color="#B8FF00" />
        </Pressable>
      </View>
      {preview.map((item) => {
        const profile = profiles.find((p) => p.id === item.profile_id);
        return (
          <Card key={item.id} className="mb-2 py-3 flex-row items-center gap-3">
            <Avatar
              name={profile ? `${profile.first_name} ${profile.last_name}` : '?'}
              uri={profile?.avatar_url}
              size="sm"
            />
            <View className="flex-1">
              <Text className="text-body text-text-primary" numberOfLines={2}>
                {getActivityMessage(item, profile)}
              </Text>
              <Text className="text-caption text-text-tertiary mt-0.5">
                {formatRelativeTime(item.created_at)}
              </Text>
            </View>
          </Card>
        );
      })}
    </View>
  );
}

export { getActivityMessage };

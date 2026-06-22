import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/ui/Badge';
import { formatRelativeTime } from '@/lib/utils';
import type { Profile, PartnerStatus } from '@/types';
import { useRouter } from 'expo-router';

interface PartnerCardProps {
  profile: Profile;
  sessionsCompleted: number;
  streak: number;
  lastActivity: string | null;
  status: PartnerStatus;
  isPartner?: boolean;
}

export function PartnerCard({
  profile,
  sessionsCompleted,
  streak,
  lastActivity,
  status,
  isPartner = false,
}: PartnerCardProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => isPartner && router.push('/partner-profile')}
    >
      <Card className="flex-1 items-center py-5">
        <Avatar
          name={`${profile.first_name} ${profile.last_name}`}
          uri={profile.avatar_url}
          size="lg"
        />
        <Text className="text-title text-text-primary font-semibold mt-3">
          {profile.first_name}
        </Text>
        <Text className="text-caption text-text-secondary">{profile.city}</Text>
        <View className="mt-3">
          <StatusBadge status={status} />
        </View>
        <View className="flex-row gap-4 mt-4">
          <View className="items-center">
            <Text className="text-body-lg text-accent font-bold">{sessionsCompleted}</Text>
            <Text className="text-caption text-text-tertiary">This week</Text>
          </View>
          <View className="items-center">
            <Text className="text-body-lg text-text-primary font-bold">{streak}d</Text>
            <Text className="text-caption text-text-tertiary">Streak</Text>
          </View>
        </View>
        {lastActivity && (
          <Text className="text-caption text-text-tertiary mt-3">
            Last active {formatRelativeTime(lastActivity)}
          </Text>
        )}
      </Card>
    </Pressable>
  );
}

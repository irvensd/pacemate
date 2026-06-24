import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { formatRelativeTime } from '@/lib/utils';
import type { Profile, PartnerStatus, CrewMemberRole } from '@/types';
import { CREW_ROLE_LABELS } from '@/types';
import { useRouter } from 'expo-router';

interface PartnerCardProps {
  profile: Profile;
  sessionsCompleted: number;
  streak: number;
  lastActivity: string | null;
  status: PartnerStatus;
  isPartner?: boolean;
  role?: CrewMemberRole | 'owner' | 'partner';
}

function getRoleLabel(role?: PartnerCardProps['role'], isPartner?: boolean): string | null {
  if (isPartner || role === 'race_partner' || role === 'partner') return CREW_ROLE_LABELS.race_partner;
  if (role === 'admin' || role === 'owner') return CREW_ROLE_LABELS.admin;
  return null;
}

export function PartnerCard({
  profile,
  sessionsCompleted,
  streak,
  lastActivity,
  status,
  isPartner = false,
  role,
}: PartnerCardProps) {
  const router = useRouter();
  const roleLabel = getRoleLabel(role, isPartner);

  return (
    <Pressable onPress={() => router.push({ pathname: '/partner-profile', params: { id: profile.id } })}>
      <Card className="flex-1 items-center py-5">
        <Avatar name={`${profile.first_name} ${profile.last_name}`} uri={profile.avatar_url} size="lg" />
        <Text className="text-title text-text-primary font-semibold mt-3">{profile.first_name}</Text>
        <Text className="text-caption text-text-secondary">{profile.city}</Text>
        <View className="mt-3">
          <StatusBadge status={status} />
        </View>
        {roleLabel && (
          <View className="mt-2">
            <Badge label={roleLabel} variant={isPartner ? 'secondary' : 'accent'} />
          </View>
        )}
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

export { PartnerCard as CrewMemberCard };

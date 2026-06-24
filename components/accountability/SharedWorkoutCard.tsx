import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import {
  computeSharedWorkoutStatus,
  getInviteById,
  getProfile,
  getSessionById,
  getSharedStatusLabel,
} from '@/lib/accountability';
import { formatDayLabel, parseDateKey } from '@/lib/utils';
import type { WorkoutAccountabilityInvite } from '@/types';

interface SharedWorkoutCardProps {
  invite: WorkoutAccountabilityInvite;
}

export function SharedWorkoutCard({ invite }: SharedWorkoutCardProps) {
  const { data: appData } = useAppDataSnapshot();
  if (!appData) return null;

  const inviterSession = getSessionById(appData, invite.planned_session_id);
  const inviteeSession = invite.linked_session_id
    ? getSessionById(appData, invite.linked_session_id)
    : undefined;
  const status = computeSharedWorkoutStatus(inviterSession, inviteeSession, invite);
  const inviter = getProfile(appData, invite.inviter_profile_id);
  const invitee = getProfile(appData, invite.invitee_profile_id);
  const session = inviterSession ?? inviteeSession;

  if (!session) return null;

  const scheduledDate = parseDateKey(session.scheduled_date);

  return (
    <Card className="mb-3 mx-4 border-accent/20">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-overline text-text-tertiary uppercase">Train With Me</Text>
        <Badge label={getSharedStatusLabel(status)} variant={status === 'both_completed' ? 'success' : 'default'} />
      </View>
      <Text className="text-body text-text-primary font-semibold mb-1">{session.title}</Text>
      <Text className="text-caption text-text-secondary mb-3">
        {formatDayLabel(scheduledDate)}
        {session.scheduled_time ? ` at ${session.scheduled_time}` : ''}
      </Text>
      <View className="flex-row items-center gap-3">
        {inviter && (
          <View className="flex-row items-center gap-2 flex-1">
            <Avatar name={`${inviter.first_name} ${inviter.last_name}`} uri={inviter.avatar_url} size="sm" />
            <View>
              <Text className="text-caption text-text-primary">{inviter.first_name}</Text>
              <Text className="text-caption text-text-tertiary capitalize">
                {inviterSession?.status ?? 'planned'}
              </Text>
            </View>
          </View>
        )}
        {invitee && (
          <View className="flex-row items-center gap-2 flex-1">
            <Avatar name={`${invitee.first_name} ${invitee.last_name}`} uri={invitee.avatar_url} size="sm" />
            <View>
              <Text className="text-caption text-text-primary">{invitee.first_name}</Text>
              <Text className="text-caption text-text-tertiary capitalize">
                {inviteeSession?.status ?? 'planned'}
              </Text>
            </View>
          </View>
        )}
      </View>
    </Card>
  );
}

export function SharedWorkoutCardByInviteId({ inviteId }: { inviteId: string }) {
  const { data: appData } = useAppDataSnapshot();
  if (!appData) return null;
  const invite = getInviteById(appData, inviteId);
  if (!invite || invite.invite_type !== 'train_together') return null;
  return <SharedWorkoutCard invite={invite} />;
}

import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import {
  useWorkoutInvites,
  useAccountabilityConnections,
} from '@/hooks/useAccountability';
import { getProfile, getSessionById } from '@/lib/accountability';
import { ACCOUNTABILITY_COPY } from '@/lib/accountability/copy';
import { formatDayLabel, parseDateKey } from '@/lib/utils';

export default function AccountabilityInboxScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const { data: appData } = useAppDataSnapshot();
  const respondToWorkoutInvite = useAuthStore((s) => s.respondToWorkoutInvite);
  const respondToConnectionRequest = useAuthStore((s) => s.respondToConnectionRequest);
  const { pendingInbound } = useAccountabilityConnections();
  const invites = useWorkoutInvites();

  const [suggestInviteId, setSuggestInviteId] = useState<string | null>(null);
  const [suggestTime, setSuggestTime] = useState(new Date());

  if (!appData || !user) return null;

  const pendingWorkoutInvites = invites.filter(
    (i) => i.invitee_profile_id === user.id && i.status === 'pending'
  );

  const acceptWorkout = async (id: string) => {
    await respondToWorkoutInvite(id, 'accepted');
  };

  const declineWorkout = async (id: string) => {
    await respondToWorkoutInvite(id, 'declined');
  };

  const suggestTimeForInvite = async () => {
    if (!suggestInviteId) return;
    await respondToWorkoutInvite(suggestInviteId, 'declined', {
      suggestedScheduledAt: suggestTime.toISOString(),
    });
    setSuggestInviteId(null);
  };

  return (
    <ScreenContainer noSafeTop>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title={ACCOUNTABILITY_COPY.inboxTitle} showBack />

        {pendingInbound.length === 0 && pendingWorkoutInvites.length === 0 && (
          <Text className="text-body text-text-secondary text-center mt-8 px-4">No pending requests.</Text>
        )}

        {pendingInbound.map((conn) => {
          const requester = getProfile(appData, conn.requester_profile_id);
          return (
            <Card key={conn.id} className="mb-3 mx-4">
              <Text className="text-body text-text-primary font-semibold mb-1">
                {requester?.first_name ?? 'Someone'} wants to be your Accountability Buddy
              </Text>
              <View className="flex-row gap-2 mt-2">
                <Button
                  title="Accept"
                  size="sm"
                  className="flex-1"
                  onPress={() => respondToConnectionRequest(conn.id, 'accepted')}
                />
                <Button
                  title="Decline"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onPress={() => respondToConnectionRequest(conn.id, 'declined')}
                />
              </View>
            </Card>
          );
        })}

        {pendingWorkoutInvites.map((invite) => {
          const inviter = getProfile(appData, invite.inviter_profile_id);
          const session = getSessionById(appData, invite.planned_session_id);
          const isTrain = invite.invite_type === 'train_together';
          return (
            <Card key={invite.id} className="mb-3 mx-4">
              <Text className="text-overline text-text-tertiary uppercase mb-1">
                {isTrain ? 'Train With Me' : 'Keep Me Accountable'}
              </Text>
              <Text className="text-body text-text-primary font-semibold mb-1">
                {inviter?.first_name ?? 'Someone'} — {session?.title ?? 'Session'}
              </Text>
              {session && (
                <Text className="text-caption text-text-secondary mb-2">
                  {formatDayLabel(parseDateKey(session.scheduled_date))}
                  {session.scheduled_time ? ` at ${session.scheduled_time}` : ''}
                </Text>
              )}
              {invite.message && (
                <Text className="text-caption text-text-secondary mb-3">{invite.message}</Text>
              )}
              <View className="flex-row gap-2">
                <Button title="Accept" size="sm" className="flex-1" onPress={() => acceptWorkout(invite.id)} />
                <Button
                  title="Decline"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onPress={() => declineWorkout(invite.id)}
                />
              </View>
              {isTrain && (
                <Button
                  title="Suggest another time"
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onPress={() => {
                    setSuggestInviteId(invite.id);
                    setSuggestTime(new Date(invite.scheduled_at));
                  }}
                />
              )}
              {invite.invite_type === 'keep_accountable' && (
                <Button
                  title="Open support view"
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onPress={() =>
                    router.push({
                      pathname: '/accountability-support',
                      params: { inviteId: invite.id },
                    })
                  }
                />
              )}
            </Card>
          );
        })}

        {suggestInviteId && Platform.OS !== 'web' && (
          <Card className="mx-4 mb-4">
            <Text className="text-body text-text-primary font-semibold mb-2">Suggest a new time</Text>
            <DateTimePicker
              value={suggestTime}
              mode="datetime"
              onChange={(_, date) => date && setSuggestTime(date)}
            />
            <Button title="Send suggestion" onPress={suggestTimeForInvite} className="mt-2" />
            <Button title="Cancel" variant="ghost" onPress={() => setSuggestInviteId(null)} className="mt-1" />
          </Card>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

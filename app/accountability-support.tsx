import { useMemo, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import {
  getBuddyVisibleSessionSummary,
  getInviteById,
  getProfile,
  getSessionById,
} from '@/lib/accountability';
import { ACCOUNTABILITY_COPY } from '@/lib/accountability/copy';
import { ENCOURAGEMENT_PRESETS, NUDGE_PRESETS } from '@/lib/accountability/nudges';
import { formatDayLabel, parseDateKey } from '@/lib/utils';

export default function AccountabilitySupportScreen() {
  const { inviteId } = useLocalSearchParams<{ inviteId: string }>();
  const user = useCurrentUser();
  const { data: appData } = useAppDataSnapshot();
  const sendAccountabilityInteraction = useAuthStore((s) => s.sendAccountabilityInteraction);
  const [nudgeOpen, setNudgeOpen] = useState(false);
  const [encourageOpen, setEncourageOpen] = useState(false);
  const [supported, setSupported] = useState(false);

  const invite = appData && inviteId ? getInviteById(appData, inviteId) : undefined;
  const session = appData && invite ? getSessionById(appData, invite.planned_session_id) : undefined;
  const athlete = appData && invite ? getProfile(appData, invite.inviter_profile_id) : undefined;

  const summary = useMemo(
    () => (session ? getBuddyVisibleSessionSummary(session) : null),
    [session]
  );

  const showCompletionCheck = useMemo(() => {
    if (!invite || !session) return false;
    if (session.status === 'completed' || session.status === 'skipped') return false;
    return Date.now() > new Date(invite.scheduled_at).getTime();
  }, [invite, session]);

  if (!appData || !user || !invite || !session || !summary) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title={ACCOUNTABILITY_COPY.supportTitle} showBack />
        <Text className="text-body text-text-secondary px-4">Invite not found.</Text>
      </ScreenContainer>
    );
  }

  const sendNudge = async (text: string) => {
    await sendAccountabilityInteraction(invite.id, 'nudge', text);
    setNudgeOpen(false);
  };

  const sendEncouragement = async (text: string) => {
    await sendAccountabilityInteraction(invite.id, 'encouragement', text);
    setEncourageOpen(false);
  };

  const sendCompletionCheck = async () => {
    await sendAccountabilityInteraction(invite.id, 'completion_check', ACCOUNTABILITY_COPY.didTheyComplete);
  };

  return (
    <ScreenContainer noSafeTop>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={ACCOUNTABILITY_COPY.supportTitle}
          subtitle={`Supporting ${athlete?.first_name ?? 'your buddy'}`}
          showBack
        />

        <Card className="mb-3 mx-4">
          <Text className="text-body text-text-primary font-semibold mb-1">{summary.title}</Text>
          <Text className="text-caption text-text-secondary">
            {formatDayLabel(parseDateKey(summary.scheduledDate))}
            {summary.scheduledTime ? ` at ${summary.scheduledTime}` : ''}
          </Text>
          <Text className="text-caption text-text-tertiary mt-2 capitalize">Status: {summary.status}</Text>
        </Card>

        {showCompletionCheck && (
          <Card className="mb-3 mx-4 border-warning/30">
            <Text className="text-body text-text-primary font-semibold mb-2">
              {ACCOUNTABILITY_COPY.didTheyComplete}
            </Text>
            <Button title="Ask completion check" onPress={sendCompletionCheck} size="sm" />
          </Card>
        )}

        <View className="px-4 gap-2 mb-8">
          <Button title="Send encouragement" variant="outline" onPress={() => setEncourageOpen(true)} />
          <Button title="Send nudge" variant="outline" onPress={() => setNudgeOpen(true)} />
          <Button
            title={supported ? 'Marked as supported' : ACCOUNTABILITY_COPY.markSupported}
            onPress={() => setSupported(true)}
            disabled={supported}
          />
        </View>
      </ScrollView>

      <BottomSheet visible={nudgeOpen} onClose={() => setNudgeOpen(false)} title="Pick a nudge">
        {NUDGE_PRESETS.map((text) => (
          <Button key={text} title={text} variant="ghost" onPress={() => sendNudge(text)} className="mb-1" />
        ))}
      </BottomSheet>

      <BottomSheet visible={encourageOpen} onClose={() => setEncourageOpen(false)} title="Send encouragement">
        {ENCOURAGEMENT_PRESETS.map((text) => (
          <Button
            key={text}
            title={text}
            variant="ghost"
            onPress={() => sendEncouragement(text)}
            className="mb-1"
          />
        ))}
      </BottomSheet>
    </ScreenContainer>
  );
}

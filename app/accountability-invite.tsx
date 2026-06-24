import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Share, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useAllSessionsQuery } from '@/hooks/queries/useSupabaseQueries';
import { useInviteTargets } from '@/hooks/useAccountability';
import {
  ACCOUNTABILITY_COPY,
  defaultInviteMessage,
  getAccountabilityLink,
} from '@/lib/accountability/copy';
import { formatDayLabel, parseDateKey } from '@/lib/utils';
import type { WorkoutInviteRecurrence, WorkoutInviteType } from '@/types';

const RECURRENCE_OPTIONS: { value: WorkoutInviteRecurrence; label: string; hint?: string }[] = [
  { value: 'one_time', label: 'One time' },
  { value: 'weekly', label: 'Weekly', hint: 'Repeats same weekday after accept' },
  { value: 'custom', label: 'Custom', hint: 'Saved for later — V1 stub' },
];

export default function AccountabilityInviteScreen() {
  const { sessionId, inviteType } = useLocalSearchParams<{
    sessionId: string;
    inviteType: WorkoutInviteType;
  }>();
  const router = useRouter();
  const user = useCurrentUser();
  const { data: allSessions } = useAllSessionsQuery();
  const createWorkoutAccountabilityInvite = useAuthStore((s) => s.createWorkoutAccountabilityInvite);
  const targets = useInviteTargets();

  const session = allSessions?.find((s) => s.id === sessionId);
  const dayLabel = session
    ? formatDayLabel(parseDateKey(session.scheduled_date))
    : undefined;

  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [recurrence, setRecurrence] = useState<WorkoutInviteRecurrence>('one_time');
  const [message, setMessage] = useState(
    defaultInviteMessage(inviteType ?? 'keep_accountable', session?.title ?? 'session', dayLabel)
  );
  const [sending, setSending] = useState(false);
  const [linkToken, setLinkToken] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const buddies = targets.filter((t) => t.source === 'buddy');
    const racePartner = targets.filter((t) => t.source === 'race_partner');
    const crew = targets.filter((t) => t.source === 'crew');
    return { buddies, racePartner, crew };
  }, [targets]);

  if (!session || !user || !inviteType) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Invite" showBack />
        <Text className="text-body text-text-secondary">Session not found.</Text>
      </ScreenContainer>
    );
  }

  const sendInvite = async () => {
    if (!selectedTarget) return;
    setSending(true);
    const { inviteToken } = await createWorkoutAccountabilityInvite({
      plannedSessionId: session.id,
      inviteeProfileId: selectedTarget,
      inviteType,
      recurrenceType: recurrence,
      message,
    });
    setSending(false);
    if (inviteToken) setLinkToken(inviteToken);
    else router.back();
  };

  const shareLink = async () => {
    let token = linkToken;
    if (!token && selectedTarget) {
      setSending(true);
      const result = await createWorkoutAccountabilityInvite({
        plannedSessionId: session.id,
        inviteeProfileId: selectedTarget,
        inviteType,
        recurrenceType: recurrence,
        message,
      });
      setSending(false);
      token = result.inviteToken;
      if (token) setLinkToken(token);
    }
    if (!token) {
      setSending(true);
      const placeholderId = `link-pending-${Date.now()}`;
      const result = await createWorkoutAccountabilityInvite({
        plannedSessionId: session.id,
        inviteeProfileId: placeholderId,
        inviteType,
        recurrenceType: recurrence,
        message,
      });
      setSending(false);
      token = result.inviteToken;
      if (token) setLinkToken(token);
    }
    if (!token) return;
    await Share.share({
      message: `${message}\n\n${getAccountabilityLink(token)}`,
      url: getAccountabilityLink(token),
    });
  };

  const title =
    inviteType === 'train_together'
      ? ACCOUNTABILITY_COPY.trainWithMeTitle
      : ACCOUNTABILITY_COPY.keepAccountableTitle;

  return (
    <ScreenContainer noSafeTop>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title={title} subtitle={session.title} showBack />

        <View className="px-4 mb-4">
          <Text className="text-overline text-text-tertiary uppercase mb-2">Invite someone</Text>

          {grouped.buddies.length > 0 && (
            <>
              <Text className="text-caption text-text-secondary mb-1">Buddies</Text>
              {grouped.buddies.map((t) => (
                <SelectableCard
                  key={t.profileId}
                  title={t.label}
                  selected={selectedTarget === t.profileId}
                  onPress={() => setSelectedTarget(t.profileId)}
                  compact
                />
              ))}
            </>
          )}

          {grouped.racePartner.length > 0 && (
            <>
              <Text className="text-caption text-text-secondary mb-1 mt-2">Race Partner</Text>
              {grouped.racePartner.map((t) => (
                <SelectableCard
                  key={t.profileId}
                  title={t.label}
                  selected={selectedTarget === t.profileId}
                  onPress={() => setSelectedTarget(t.profileId)}
                  compact
                />
              ))}
            </>
          )}

          {grouped.crew.length > 0 && (
            <>
              <Text className="text-caption text-text-secondary mb-1 mt-2">Crew</Text>
              {grouped.crew.map((t) => (
                <SelectableCard
                  key={t.profileId}
                  title={t.label}
                  selected={selectedTarget === t.profileId}
                  onPress={() => setSelectedTarget(t.profileId)}
                  compact
                />
              ))}
            </>
          )}

          {targets.length === 0 && (
            <Card className="mb-3 py-3">
              <Text className="text-body text-text-secondary">
                No buddies yet. Share a link to invite someone who is not on Veyrivo.
              </Text>
            </Card>
          )}

          <Pressable onPress={shareLink} className="mt-2 mb-4">
            <Text className="text-caption text-accent font-semibold">Invite by link</Text>
          </Pressable>

          <Text className="text-overline text-text-tertiary uppercase mb-2">Message</Text>
          <Input value={message} onChangeText={setMessage} multiline numberOfLines={3} className="mb-4" />

          <Text className="text-overline text-text-tertiary uppercase mb-2">Recurrence</Text>
          {RECURRENCE_OPTIONS.map((opt) => (
            <SelectableCard
              key={opt.value}
              title={opt.label}
              description={opt.hint}
              selected={recurrence === opt.value}
              onPress={() => setRecurrence(opt.value)}
              compact
            />
          ))}

          <Button
            title={ACCOUNTABILITY_COPY.sendInvite}
            onPress={sendInvite}
            disabled={!selectedTarget || sending}
            className="mt-4"
          />
          {linkToken && (
            <Button title="Share invite link" variant="outline" onPress={shareLink} className="mt-2" />
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getSessionSubtitle } from '@/lib/planner/sessionDisplay';
import type { PlannedSession } from '@/types';

import { ACCOUNTABILITY_COPY } from '@/lib/accountability/copy';

interface GeneratedTrainingCardProps {
  session: PlannedSession;
  onMove?: () => void;
  onSkip?: () => void;
  onEdit?: () => void;
  onInviteAccountability?: () => void;
}

export function GeneratedTrainingCard({
  session,
  onMove,
  onSkip,
  onEdit,
  onInviteAccountability,
}: GeneratedTrainingCardProps) {
  const router = useRouter();
  const subtitle = getSessionSubtitle(session);
  const whyText =
    session.why_this_matters ??
    session.workout_blocks?.[0]?.items?.[0] ??
    session.purpose ??
    null;

  return (
    <Card variant="accent" className="mb-4">
      <Text className="text-overline text-text-tertiary uppercase mb-1">Today&apos;s Session</Text>
      <Text className="text-body text-text-primary font-semibold mb-1">{session.title}</Text>
      {subtitle ? (
        <Text className="text-caption text-text-secondary mb-2">{subtitle}</Text>
      ) : null}
      {whyText ? (
        <Text className="text-caption text-text-secondary mb-3">{whyText}</Text>
      ) : null}
      <Button
        title="Start Session"
        onPress={() => router.push({ pathname: '/session-details', params: { id: session.id } })}
        className="mb-2"
      />
      {session.status === 'planned' && onInviteAccountability && (
        <Button
          title={ACCOUNTABILITY_COPY.inviteAction}
          variant="outline"
          onPress={onInviteAccountability}
          className="mb-2"
        />
      )}
      {(onMove || onSkip || onEdit) && (
        <View className="flex-row justify-center gap-4 mb-2">
          {onMove && (
            <Pressable onPress={onMove} hitSlop={8}>
              <Text className="text-caption text-accent font-semibold">Move</Text>
            </Pressable>
          )}
          {onSkip && (
            <Pressable onPress={onSkip} hitSlop={8}>
              <Text className="text-caption text-accent font-semibold">Skip</Text>
            </Pressable>
          )}
          {onEdit && (
            <Pressable onPress={onEdit} hitSlop={8}>
              <Text className="text-caption text-accent font-semibold">Edit</Text>
            </Pressable>
          )}
        </View>
      )}
      <Button title="View Week" variant="outline" onPress={() => router.push('/plan-week')} />
    </Card>
  );
}

import { View, Text, Pressable } from 'react-native';
import { CheckCircle2, Circle, MoreHorizontal } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { WORKOUT_TYPE_LABELS } from '@/types';
import type { PlannedSession } from '@/types';
import { useRouter } from 'expo-router';
import { getSessionSubtitle } from '@/lib/planner/sessionDisplay';
import { DAY_LABELS } from '@/types';

interface SessionCardProps {
  session: PlannedSession;
  isOwner?: boolean;
  onCheckIn?: () => void;
  onComplete?: () => void;
  onMove?: () => void;
  onSkip?: () => void;
  onEdit?: () => void;
  onInviteAccountability?: () => void;
  accountabilityBadge?: string;
  compact?: boolean;
}

export function SessionCard({
  session,
  isOwner = false,
  onCheckIn,
  onComplete,
  onMove,
  onSkip,
  onEdit,
  onInviteAccountability,
  accountabilityBadge,
  compact = false,
}: SessionCardProps) {
  const router = useRouter();
  const label = session.title || WORKOUT_TYPE_LABELS[session.workout_type];
  const isDone = session.status === 'completed';
  const isSkipped = session.status === 'skipped';
  const subtitle = getSessionSubtitle(session);
  const dayIndex = new Date(`${session.scheduled_date}T12:00:00`).getDay();
  const dayLabel = DAY_LABELS[dayIndex];

  if (compact) {
    return (
      <Pressable onPress={() => router.push({ pathname: '/session-details', params: { id: session.id } })}>
        <View className={`flex-row items-center gap-2 py-1.5 ${isSkipped ? 'opacity-50' : ''}`}>
          {isDone ? (
            <CheckCircle2 size={14} color="#B8FF00" />
          ) : (
            <Circle size={14} color="#636366" />
          )}
          <Text className={`text-caption flex-1 ${isDone ? 'text-text-secondary' : 'text-text-primary'}`} numberOfLines={1}>
            {label}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Card className={`mb-2 ${isSkipped ? 'opacity-60' : ''}`}>
      <Pressable onPress={() => router.push({ pathname: '/session-details', params: { id: session.id } })}>
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1">
            <Text className="text-body text-text-primary font-semibold">{label}</Text>
            <Text className="text-caption text-text-tertiary mt-0.5">
              {dayLabel}
              {subtitle ? ` · ${subtitle}` : ''}
              {session.scheduled_time ? ` · ${session.scheduled_time}` : ''}
            </Text>
            {session.status === 'skipped' && session.skip_reason && (
              <Text className="text-caption text-text-tertiary mt-1 capitalize">Skipped — {session.skip_reason.replace('_', ' ')}</Text>
            )}
            {accountabilityBadge && (
              <Text className="text-caption text-accent mt-1">{accountabilityBadge}</Text>
            )}
          </View>
          {isOwner && session.status === 'planned' && onEdit && (
            <Pressable onPress={onEdit} hitSlop={8}>
              <MoreHorizontal size={20} color="#636366" />
            </Pressable>
          )}
        </View>
      </Pressable>

      {isOwner && session.status === 'planned' && (
        <View className="flex-row flex-wrap gap-2 mt-2">
          {onComplete && (
            <Button title="Complete" size="sm" onPress={onComplete} className="flex-1 min-w-[88px]" />
          )}
          {onCheckIn && (
            <Button title="Check In" variant="outline" size="sm" onPress={onCheckIn} className="flex-1 min-w-[88px]" />
          )}
          {onMove && (
            <Button title="Move" variant="ghost" size="sm" onPress={onMove} />
          )}
          {onSkip && (
            <Button title="Skip" variant="ghost" size="sm" onPress={onSkip} />
          )}
          {onInviteAccountability && (
            <Pressable onPress={onInviteAccountability} hitSlop={8} className="py-1">
              <Text className="text-caption text-accent font-semibold">Invite Accountability</Text>
            </Pressable>
          )}
        </View>
      )}
    </Card>
  );
}

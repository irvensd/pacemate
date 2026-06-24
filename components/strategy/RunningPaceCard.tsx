import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import {
  formatKmSplit,
  parseKmPaceSeconds,
  type PaceLeader,
} from '@/lib/strategy/confidence';
import { cn } from '@/lib/utils';

interface RunningPaceCardProps {
  userName: string;
  partnerName: string;
  userPace: string;
  partnerPace: string;
  teamPaceTarget: string;
  kmSplitTarget: string;
  paceLeader: PaceLeader;
  communicationCue: string;
  onPaceLeaderChange?: (leader: PaceLeader) => void;
}

const LEADER_OPTIONS: { label: string; value: PaceLeader }[] = [
  { label: 'Athlete A leads', value: 'athlete_a' },
  { label: 'Athlete B leads', value: 'athlete_b' },
  { label: 'Alternate by course section', value: 'alternate' },
];

export function RunningPaceCard({
  userName,
  partnerName,
  userPace,
  partnerPace,
  teamPaceTarget,
  kmSplitTarget,
  paceLeader,
  communicationCue,
  onPaceLeaderChange,
}: RunningPaceCardProps) {
  return (
    <Card className="mb-3">
      <Text className="text-title text-text-primary font-semibold mb-3">Running</Text>

      <View className="flex-row gap-4 mb-4">
        <View className="flex-1">
          <Text className="text-caption text-text-tertiary uppercase mb-1">{userName}</Text>
          <Text className="text-body text-text-primary font-medium">{userPace}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-caption text-text-tertiary uppercase mb-1">{partnerName}</Text>
          <Text className="text-body text-text-primary font-medium">{partnerPace}</Text>
        </View>
      </View>

      <View className="bg-surface-elevated rounded-lg p-3 mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Shared Team Pace Target</Text>
        <Text className="text-body-lg text-accent font-semibold">{teamPaceTarget}</Text>
      </View>

      <View className="bg-surface-elevated rounded-lg p-3 mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Projected 1 km Split</Text>
        <Text className="text-body text-text-primary font-medium">{kmSplitTarget}</Text>
      </View>

      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Pace Leader
      </Text>
      {LEADER_OPTIONS.map((opt) => (
        <Pressable
          key={opt.value}
          onPress={() => onPaceLeaderChange?.(opt.value)}
          disabled={!onPaceLeaderChange}
        >
          <View
            className={cn(
              'py-3 px-4 rounded-lg mb-2 border',
              paceLeader === opt.value ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
            )}
          >
            <Text
              className={cn(
                'text-body',
                paceLeader === opt.value ? 'text-accent font-semibold' : 'text-text-primary'
              )}
            >
              {opt.label.replace('Athlete A', userName).replace('Athlete B', partnerName)}
            </Text>
          </View>
        </Pressable>
      ))}

      <View className="bg-secondary-dim border border-secondary/30 rounded-lg p-3 mt-2 mb-3">
        <Text className="text-caption text-secondary uppercase mb-1">Communication Cue</Text>
        <Text className="text-body text-text-primary leading-5">{communicationCue}</Text>
      </View>

      <View className="bg-surface border border-border rounded-lg p-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Race Rule Reminder</Text>
        <Text className="text-body text-text-secondary">
          Stay together through every run segment.
        </Text>
      </View>
    </Card>
  );
}

export function deriveKmSplitTarget(teamPaceTarget: string, userPace: string, partnerPace: string): string {
  const fromTarget = parseKmPaceSeconds(teamPaceTarget);
  if (fromTarget) return formatKmSplit(fromTarget);

  const userSec = userPace.includes('/km') ? parseKmPaceSeconds(userPace) : null;
  const partnerSec = partnerPace.includes('/km') ? parseKmPaceSeconds(partnerPace) : null;
  if (userSec && partnerSec) return formatKmSplit(Math.round((userSec + partnerSec) / 2));
  if (userSec) return formatKmSplit(userSec);
  if (partnerSec) return formatKmSplit(partnerSec);
  return 'Set team pace target';
}

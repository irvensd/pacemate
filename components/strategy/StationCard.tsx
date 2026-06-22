import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { STATION_LABELS, type StationName, type ConfidenceLevel } from '@/types';
import { cn } from '@/lib/utils';

const confidenceColors: Record<ConfidenceLevel, string> = {
  strong: 'text-accent',
  developing: 'text-warning',
  needs_work: 'text-danger',
};

const confidenceLabels: Record<ConfidenceLevel, string> = {
  strong: 'Strong',
  developing: 'Developing',
  needs_work: 'Needs Work',
};

interface StationCardProps {
  stationName: StationName;
  yourConfidence: ConfidenceLevel;
  partnerConfidence: ConfidenceLevel;
  yourRecent: string;
  partnerRecent: string;
  recommendation: string;
  partnerAPct: number;
  partnerBPct: number;
  partnerAName: string;
  partnerBName: string;
  onAdjust?: () => void;
}

export function StationCard({
  stationName,
  yourConfidence,
  partnerConfidence,
  yourRecent,
  partnerRecent,
  recommendation,
  partnerAPct,
  partnerBPct,
  partnerAName,
  partnerBName,
}: StationCardProps) {
  return (
    <Card className="mb-3">
      <Text className="text-title text-text-primary font-semibold mb-3">
        {STATION_LABELS[stationName]}
      </Text>

      <View className="flex-row gap-4 mb-3">
        <View className="flex-1">
          <Text className="text-caption text-text-tertiary uppercase mb-1">You</Text>
          <Text className={cn('text-body font-semibold', confidenceColors[yourConfidence])}>
            {confidenceLabels[yourConfidence]}
          </Text>
          <Text className="text-caption text-text-secondary mt-0.5">{yourRecent}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-caption text-text-tertiary uppercase mb-1">Partner</Text>
          <Text className={cn('text-body font-semibold', confidenceColors[partnerConfidence])}>
            {confidenceLabels[partnerConfidence]}
          </Text>
          <Text className="text-caption text-text-secondary mt-0.5">{partnerRecent}</Text>
        </View>
      </View>

      <View className="bg-surface-elevated rounded-lg p-3 mb-3">
        <Text className="text-caption text-text-tertiary uppercase mb-1">Split</Text>
        <View className="flex-row h-2 rounded-full overflow-hidden bg-border mb-2">
          <View className="bg-accent h-full" style={{ width: `${partnerAPct}%` }} />
          <View className="bg-secondary h-full" style={{ width: `${partnerBPct}%` }} />
        </View>
        <View className="flex-row justify-between">
          <Text className="text-caption text-accent">{partnerAName}: {partnerAPct}%</Text>
          <Text className="text-caption text-secondary">{partnerBName}: {partnerBPct}%</Text>
        </View>
      </View>

      <Text className="text-body text-text-secondary leading-5">{recommendation}</Text>
    </Card>
  );
}

export function StrategyExportCard({
  teamName,
  raceName,
  raceDate,
  goalTime,
  stations,
}: {
  teamName: string;
  raceName: string;
  raceDate: string;
  goalTime: string;
  stations: { name: string; splitA: number; splitB: number }[];
}) {
  return (
    <Card variant="elevated" className="border-accent/20">
      <Text className="text-overline text-accent uppercase mb-2">Race Day Plan</Text>
      <Text className="text-title-lg text-text-primary font-bold mb-1">{teamName}</Text>
      <Text className="text-body text-text-secondary mb-4">{raceName} · {raceDate}</Text>
      <Text className="text-body-lg text-accent font-bold mb-4">Goal: {goalTime}</Text>
      {stations.map((s) => (
        <View key={s.name} className="flex-row justify-between py-2 border-t border-border">
          <Text className="text-body text-text-primary">{s.name}</Text>
          <Text className="text-body text-text-secondary">{s.splitA}/{s.splitB}</Text>
        </View>
      ))}
      <Text className="text-caption text-text-tertiary mt-4 text-center">
        Export to PDF — coming soon
      </Text>
    </Card>
  );
}

import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { STATION_LABELS, type StationName } from '@/types';
import type { StationConfidenceView } from '@/lib/strategy/confidence';
import { cn } from '@/lib/utils';

interface StationStrategyCardProps {
  view: StationConfidenceView;
  partnerAName: string;
  partnerBName: string;
  onLogScore?: (station: StationName) => void;
  proFeaturesEnabled?: boolean;
}

function tierLabel(tier: StationConfidenceView['user']['tier'], count: number): string {
  if (tier === 'none') return 'No baseline yet';
  if (tier === 'baseline') return 'Baseline recorded';
  return `${count} recent scores`;
}

export function StationStrategyCard({
  view,
  partnerAName,
  partnerBName,
  onLogScore,
  proFeaturesEnabled = true,
}: StationStrategyCardProps) {
  const { station, user, partner, canRecommendSplit, splitConfidence, trend, recommendation, partnerAPct, partnerBPct } = view;

  return (
    <Card className="mb-3">
      <Text className="text-title text-text-primary font-semibold mb-3">
        {STATION_LABELS[station]}
      </Text>

      <View className="flex-row gap-4 mb-3">
        <View className="flex-1">
          <Text className="text-caption text-text-tertiary uppercase mb-1">You</Text>
          <Text className="text-body font-semibold text-text-primary">{tierLabel(user.tier, user.scoreCount)}</Text>
          {user.tier !== 'none' && (
            <>
              <Text className="text-caption text-text-secondary mt-0.5">{user.display}</Text>
              {user.recordedLabel && (
                <Text className="text-overline text-text-tertiary mt-0.5">{user.recordedLabel}</Text>
              )}
            </>
          )}
        </View>
        <View className="flex-1">
          <Text className="text-caption text-text-tertiary uppercase mb-1">Partner</Text>
          <Text className="text-body font-semibold text-text-primary">{tierLabel(partner.tier, partner.scoreCount)}</Text>
          {partner.tier !== 'none' && (
            <>
              <Text className="text-caption text-text-secondary mt-0.5">{partner.display}</Text>
              {partner.recordedLabel && (
                <Text className="text-overline text-text-tertiary mt-0.5">{partner.recordedLabel}</Text>
              )}
            </>
          )}
        </View>
      </View>

      {user.tier === 'none' && partner.tier === 'none' && (
        <View className="bg-surface-elevated rounded-lg p-3 mb-3">
          <Text className="text-body text-text-secondary mb-3">
            Log a recent result to unlock a recommendation.
          </Text>
          {onLogScore && (
            <Button title="Log Station Score" size="sm" variant="outline" onPress={() => onLogScore(station)} />
          )}
        </View>
      )}

      {(user.tier === 'none' || partner.tier === 'none') && !(user.tier === 'none' && partner.tier === 'none') && (
        <View className="bg-surface-elevated rounded-lg p-3 mb-3">
          <Text className="text-body text-text-secondary">
            Both athletes need a baseline before split recommendations appear.
          </Text>
          {onLogScore && (
            <Button title="Log Station Score" size="sm" variant="outline" onPress={() => onLogScore(station)} className="mt-3" />
          )}
        </View>
      )}

      {proFeaturesEnabled && canRecommendSplit && splitConfidence === 'early' && recommendation && (
        <View className="bg-surface-elevated rounded-lg p-3 mb-3">
          <Text className="text-overline text-warning uppercase mb-1">Early recommendation</Text>
          <Text className="text-body text-text-secondary leading-5">{recommendation}</Text>
        </View>
      )}

      {proFeaturesEnabled && canRecommendSplit && splitConfidence && splitConfidence !== 'early' && partnerAPct != null && partnerBPct != null && (
        <>
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="text-caption text-text-tertiary uppercase">Confidence</Text>
            <Text className={cn(
              'text-caption font-semibold capitalize',
              splitConfidence === 'strong' ? 'text-accent' : 'text-secondary'
            )}>
              {splitConfidence}
            </Text>
            {trend && (
              <Text className="text-caption text-text-tertiary capitalize">· {trend}</Text>
            )}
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
          {recommendation && (
            <Text className="text-body text-text-secondary leading-5">{recommendation}</Text>
          )}
        </>
      )}
    </Card>
  );
}

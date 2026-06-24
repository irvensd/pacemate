import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { PlanBadge } from '@/components/subscription/ProBadge';
import { useSubscription } from '@/hooks/useSubscription';
import { BILLING_LABELS } from '@/types';

export function SubscriptionStatusCard() {
  const { plan, billingOption, crewName, memberCount, memberLimit, isPro } = useSubscription();

  return (
    <Card className="mb-4">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-overline text-text-tertiary uppercase">Crew Plan</Text>
        <PlanBadge plan={plan} />
      </View>
      <Text className="text-title text-text-primary font-semibold mb-1">{crewName}</Text>
      <Text className="text-body text-text-secondary">
        {memberCount} of {memberLimit} members
      </Text>
      {isPro && billingOption && (
        <Text className="text-caption text-accent mt-2">{BILLING_LABELS[billingOption]}</Text>
      )}
      {!isPro && (
        <Text className="text-caption text-text-tertiary mt-2">
          Upgrade to Pro for up to 12 members and advanced strategy tools.
        </Text>
      )}
    </Card>
  );
}

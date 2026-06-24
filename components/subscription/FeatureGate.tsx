import type { ReactNode } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import type { ProFeature } from '@/types';
import { UpgradePrompt } from '@/components/subscription/UpgradePrompt';

interface FeatureGateProps {
  feature: ProFeature;
  children: ReactNode;
  lockedTitle?: string;
  lockedDescription?: string;
  compact?: boolean;
}

export function FeatureGate({
  feature,
  children,
  lockedTitle,
  lockedDescription,
  compact,
}: FeatureGateProps) {
  const { hasFeature } = useSubscription();

  if (hasFeature(feature)) {
    return <>{children}</>;
  }

  return (
    <UpgradePrompt
      feature={feature}
      title={lockedTitle}
      description={lockedDescription}
      compact={compact}
    />
  );
}

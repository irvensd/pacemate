import { View, Text } from 'react-native';
import { Lock } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProBadge } from '@/components/subscription/ProBadge';
import { FEATURE_COPY } from '@/lib/subscription/features';
import type { ProFeature } from '@/types';

interface UpgradePromptProps {
  feature: ProFeature;
  title?: string;
  description?: string;
  compact?: boolean;
}

export function UpgradePrompt({ feature, title, description, compact = false }: UpgradePromptProps) {
  const router = useRouter();
  const copy = FEATURE_COPY[feature];

  return (
    <Card variant={compact ? 'default' : 'elevated'} className="border-accent/20 mb-3">
      <View className="flex-row items-center gap-2 mb-2">
        <Lock size={16} color="#B8FF00" />
        <ProBadge compact />
      </View>
      <Text className="text-title text-text-primary font-semibold mb-1">
        {title ?? copy?.title ?? 'Pro Feature'}
      </Text>
      <Text className="text-body text-text-secondary mb-4 leading-5">
        {description ?? copy?.description ?? 'Unlock this feature with Veyrivo Pro.'}
      </Text>
      <Button title="Unlock with Veyrivo Pro" size="sm" onPress={() => router.push('/paywall')} />
    </Card>
  );
}

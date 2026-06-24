import { View, Text } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { ProBadge } from '@/components/subscription/ProBadge';

export function ProInsightCard() {
  return (
    <Card variant="elevated" className="mb-4 border border-accent/20">
      <View className="flex-row items-center gap-2 mb-2">
        <Sparkles size={16} color="#B8FF00" />
        <ProBadge compact />
        <Text className="text-overline text-accent uppercase">Pro Insight</Text>
      </View>
      <Text className="text-body text-text-primary leading-6">
        Your Ski Erg and Wall Ball trends suggest a 55/45 split in Jordan&apos;s favor.
      </Text>
    </Card>
  );
}

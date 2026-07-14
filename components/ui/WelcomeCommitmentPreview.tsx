import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';

/** Static welcome illustration — not live data, not interactive. */
export function WelcomeCommitmentPreview({ compact }: { compact?: boolean }) {
  const sectionGap = compact ? 'mb-2.5' : 'mb-3';

  return (
    <Card
      variant="elevated"
      className={compact ? 'py-3 px-3.5' : 'py-3.5 px-4'}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Example: today's commitment with accountability"
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text className="text-caption text-accent/70 uppercase tracking-[0.14em] mb-1">
          Preview
        </Text>
        <Text className={`text-overline text-accent uppercase tracking-[0.14em] ${sectionGap}`}>
          Today&apos;s Commitment
        </Text>

        <View className={sectionGap}>
          <Text className="text-title text-text-primary font-semibold">Tempo Run</Text>
          <Text className="text-body text-text-secondary mt-0.5">6:30 AM</Text>
        </View>

        <View className={sectionGap}>
          <Text className="text-caption text-text-tertiary uppercase tracking-[0.12em] mb-0.5">
            Accountability Partner
          </Text>
          <Text className="text-body text-text-primary">Jordan</Text>
        </View>

        <View>
          <Text className="text-caption text-text-tertiary uppercase tracking-[0.12em] mb-0.5">
            Status
          </Text>
          <Text className="text-body text-text-secondary">Scheduled</Text>
        </View>
      </View>
    </Card>
  );
}

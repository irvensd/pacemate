import { View, Text, ScrollView } from 'react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { getSourceRegistrySummary } from '@/lib/training-engine/sourceRegistry';

export default function TrainingStandardsScreen() {
  const summary = getSourceRegistrySummary();

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Training Standards" showBack />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card className="mb-3 py-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Race standard version</Text>
          <Text className="text-body text-text-primary">{summary.raceStandardVersion}</Text>
        </Card>
        <Card className="mb-3 py-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Last reviewed</Text>
          <Text className="text-body text-text-primary">{summary.lastReviewedAt}</Text>
        </Card>
        <Card className="mb-3 py-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Plan engine version</Text>
          <Text className="text-body text-text-primary">{summary.engineVersion}</Text>
        </Card>
        {summary.sources.map((s) => (
          <Card key={s.id} className="mb-3 py-3">
            <Text className="text-caption text-text-primary font-semibold">{s.label}</Text>
            <Text className="text-caption text-text-tertiary mt-1">{s.description}</Text>
          </Card>
        ))}
        <Card className="mb-6 py-3 border border-dashed border-border">
          <Text className="text-caption text-text-secondary">{summary.disclaimer}</Text>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

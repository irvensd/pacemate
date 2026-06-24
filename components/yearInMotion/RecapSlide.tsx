import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Card } from '@/components/ui/Card';
import { VeyrivoBrand } from '@/components/ui/VeyrivoBrand';
import type { RecapStorySlide } from '@/lib/recaps/annualRecapTypes';

interface RecapSlideProps {
  slide: RecapStorySlide;
  athleteName: string;
  year: number;
}

export function RecapSlide({ slide, athleteName, year }: RecapSlideProps) {
  return (
    <Animated.View entering={FadeIn.duration(280)} className="flex-1 px-6 justify-center">
      <VeyrivoBrand markSize={32} className="mb-8 opacity-80" />

      {slide.cardType === 'intro' && (
        <Text className="text-overline text-text-tertiary uppercase tracking-widest mb-2">
          {athleteName}
        </Text>
      )}

      <Text className="text-display text-text-primary font-bold mb-3">{slide.title}</Text>
      <Text className="text-body-lg text-text-secondary mb-6">{slide.subtitle}</Text>

      {slide.heroStat && (
        <Card variant="accent" className="mb-6 py-5">
          <Text className="text-title text-text-primary font-semibold text-center">{slide.heroStat}</Text>
        </Card>
      )}

      {slide.metrics.length > 0 && (
        <View className="gap-3">
          {slide.metrics.map((m) => (
            <Card key={m.label} className="py-3 flex-row justify-between items-center">
              <Text className="text-body text-text-secondary">{m.label}</Text>
              <Text className="text-body text-text-primary font-semibold">{m.value}</Text>
            </Card>
          ))}
        </View>
      )}

      {slide.cardType === 'intro' && (
        <Text className="text-caption text-text-tertiary mt-8 text-center">{year} · VEYRIVO YEAR IN MOTION</Text>
      )}
    </Animated.View>
  );
}

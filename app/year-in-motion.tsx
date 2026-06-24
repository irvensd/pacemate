import { View, Text, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { YearInMotionStory } from '@/components/yearInMotion/YearInMotionStory';
import { useYearInMotion } from '@/hooks/useYearInMotion';
import { Button } from '@/components/ui/Button';
import { VeyrivoBrand } from '@/components/ui/VeyrivoBrand';
import type { RecapStorySlide } from '@/lib/recaps/annualRecapTypes';

export default function YearInMotionScreen() {
  const { preview, year } = useLocalSearchParams<{ preview?: string; year?: string }>();
  const router = useRouter();
  const isPreview = preview === '1' || preview === 'true';
  const recapYear = year ? parseInt(year, 10) : undefined;

  const { availability, recap, slides, athleteName, canShareWithCrew, shareWithCrew, logShare } =
    useYearInMotion({ preview: isPreview, year: recapYear });

  if (!availability.isAvailable && !isPreview) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-8">
        <VeyrivoBrand markSize={40} className="mb-6" />
        <Text className="text-title text-text-primary font-bold text-center mb-3">
          VEYRIVO YEAR IN MOTION
        </Text>
        <Text className="text-body text-text-secondary text-center mb-6">
          {availability.profileSubtitle}
        </Text>
        <Text className="text-caption text-text-tertiary text-center mb-8">
          Your personalized recap opens December 1 each year and stays available through January.
        </Text>
        <Button title="Back to Profile" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  if (!recap || slides.length === 0) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color="#B8FF00" />
      </View>
    );
  }

  return (
    <YearInMotionStory
      recap={recap}
      slides={slides}
      athleteName={athleteName}
      canShareWithCrew={canShareWithCrew}
      onShareWithCrew={async () => shareWithCrew()}
      onLogShare={async (slide, shareType) => logShare(slide.cardType, shareType)}
    />
  );
}

import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { RecapSlidePager } from './RecapSlidePager';
import { ShareRecapSheet } from './ShareRecapSheet';
import type { RecapStorySlide } from '@/lib/recaps/annualRecapTypes';
import type { AnnualRecap } from '@/types';

interface YearInMotionStoryProps {
  recap: AnnualRecap;
  slides: RecapStorySlide[];
  athleteName: string;
  canShareWithCrew: boolean;
  onShareWithCrew: (slide: RecapStorySlide) => Promise<void>;
  onLogShare: (slide: RecapStorySlide, shareType: 'native_share' | 'exported_image') => Promise<void>;
}

export function YearInMotionStory({
  recap,
  slides,
  athleteName,
  canShareWithCrew,
  onShareWithCrew,
  onLogShare,
}: YearInMotionStoryProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);

  const currentSlide = slides[page];

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <X size={24} color="#A1A1A6" />
        </Pressable>
        <View className="flex-row gap-1 flex-1 mx-4">
          {slides.map((s, i) => (
            <View
              key={s.id}
              className={`h-1 flex-1 rounded-full ${i <= page ? 'bg-accent' : 'bg-surface-elevated'}`}
            />
          ))}
        </View>
        <View className="w-6" />
      </View>

      <RecapSlidePager
        slides={slides}
        athleteName={athleteName}
        year={recap.recap_year}
        page={page}
        onPageChange={setPage}
      />

      <View className="px-4 gap-2 pb-2">
        {currentSlide?.shareable && (
          <Button title="Share This Card" variant="outline" onPress={() => setShareOpen(true)} />
        )}
        {canShareWithCrew && currentSlide?.shareable && (
          <Button
            title="Share with My Crew"
            variant="ghost"
            onPress={() => currentSlide && onShareWithCrew(currentSlide)}
          />
        )}
        {currentSlide?.cardType === 'next_year' && (
          <Button title="Set My Next Goal" onPress={() => router.push('/race-settings')} />
        )}
      </View>

      {currentSlide && (
        <ShareRecapSheet
          visible={shareOpen}
          onClose={() => setShareOpen(false)}
          slide={currentSlide}
          year={recap.recap_year}
          athleteName={athleteName}
          onShared={async (type) => {
            await onLogShare(currentSlide, type);
            setShareOpen(false);
          }}
        />
      )}
    </View>
  );
}

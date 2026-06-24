import { useRef, useState } from 'react';
import { View, Pressable, useWindowDimensions } from 'react-native';
import PagerView from 'react-native-pager-view';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { RecapSlide } from './RecapSlide';
import type { RecapStorySlide } from '@/lib/recaps/annualRecapTypes';

interface RecapSlidePagerProps {
  slides: RecapStorySlide[];
  athleteName: string;
  year: number;
  page: number;
  onPageChange: (index: number) => void;
}

export function RecapSlidePager({
  slides,
  athleteName,
  year,
  page,
  onPageChange,
}: RecapSlidePagerProps) {
  const pagerRef = useRef<PagerView>(null);
  const { width } = useWindowDimensions();
  const [height] = useState(600);

  const goTo = (index: number) => {
    const next = Math.max(0, Math.min(slides.length - 1, index));
    pagerRef.current?.setPage(next);
    onPageChange(next);
  };

  return (
    <View className="flex-1">
      <PagerView
        ref={pagerRef}
        style={{ flex: 1, width, height }}
        initialPage={page}
        onPageSelected={(e) => onPageChange(e.nativeEvent.position)}
      >
        {slides.map((slide) => (
          <View key={slide.id} className="flex-1">
            <RecapSlide slide={slide} athleteName={athleteName} year={year} />
          </View>
        ))}
      </PagerView>

      <View className="flex-row items-center justify-between px-4 pb-4">
        <Pressable onPress={() => goTo(page - 1)} disabled={page === 0} hitSlop={12}>
          <ChevronLeft size={28} color={page === 0 ? '#3A3A3C' : '#B8FF00'} />
        </Pressable>
        <Pressable onPress={() => goTo(page + 1)} disabled={page >= slides.length - 1} hitSlop={12}>
          <ChevronRight size={28} color={page >= slides.length - 1 ? '#3A3A3C' : '#B8FF00'} />
        </Pressable>
      </View>
    </View>
  );
}

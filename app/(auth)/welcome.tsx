import { useEffect, useState } from 'react';
import { View, Text, AccessibilityInfo, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Button } from '@/components/ui/Button';
import { VeyrivoBrand, WelcomeValueCard } from '@/components/ui/VeyrivoBrand';
import { VEYRIVO_LOGO_BG } from '@/components/ui/VeyrivoLogo';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [reduceMotion, setReduceMotion] = useState(false);

  const compact = height < 700;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  const fade = (delay: number) => (reduceMotion ? undefined : FadeIn.duration(480).delay(delay));

  return (
    <View className="flex-1" style={{ backgroundColor: VEYRIVO_LOGO_BG }}>
      <LinearGradient
        colors={['#000000', '#060606', '#0A0A0B']}
        locations={[0, 0.45, 1]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <LinearGradient
        colors={['rgba(184,255,0,0.05)', 'rgba(184,255,0,0.012)', 'transparent']}
        locations={[0, 0.35, 1]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 320 }}
      />

      <View
        className="flex-1 px-6"
        style={{ paddingTop: insets.top + (compact ? 14 : 18), paddingBottom: insets.bottom + 14 }}
      >
        <View className="flex-1 justify-between">
          <View>
            <Animated.View entering={fade(0)} className={compact ? 'mb-7' : 'mb-8'}>
              <VeyrivoBrand markSize={compact ? 42 : 48} />
            </Animated.View>

            <Animated.View entering={fade(90)} className={compact ? 'mb-6' : 'mb-7'}>
              <Text className="text-overline text-accent uppercase tracking-[0.16em] mb-3">
                Hybrid Race Prep
              </Text>
              <Text
                className={`${compact ? 'text-display' : 'text-display-lg'} text-text-primary font-bold leading-[1.06] mb-4`}
                accessibilityRole="header"
                maxFontSizeMultiplier={1.2}
              >
                Train your race.{'\n'}Your way.
              </Text>
              <Text
                className="text-body-lg text-text-secondary leading-[26px]"
                style={{ maxWidth: 318 }}
                maxFontSizeMultiplier={1.25}
              >
                A race plan built around your goal, schedule, and equipment. Train solo, with a
                partner, or with your Crew.
              </Text>
            </Animated.View>

            <Animated.View entering={fade(190)} className={compact ? 'mb-4' : 'mb-5'}>
              <WelcomeValueCard compact={compact} />
            </Animated.View>

            <Animated.View entering={fade(270)}>
              <Text className="text-caption text-text-tertiary/90 tracking-wide">
                Solo
                <Text className="text-text-tertiary/60"> · </Text>
                Race Partners
                <Text className="text-text-tertiary/60"> · </Text>
                Crew
              </Text>
            </Animated.View>
          </View>

          <Animated.View entering={fade(360)} className="gap-3 pt-5">
            <Button
              title="Create Your Race Plan"
              size="lg"
              onPress={() => router.push('/(auth)/sign-up')}
              accessibilityLabel="Create Your Race Plan"
              accessibilityHint="Create an account and start building your race preparation plan"
            />
            <Button
              title="Sign In"
              variant="outline"
              size="lg"
              onPress={() => router.push('/(auth)/sign-in')}
              accessibilityLabel="Sign In"
              accessibilityHint="Opens sign in"
            />
            <Text className="text-caption text-text-tertiary/80 text-center pt-1">
              Create an account to save your plan, progress, and accountability connections.
            </Text>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

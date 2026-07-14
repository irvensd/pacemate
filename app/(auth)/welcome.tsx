import { useEffect, useState } from 'react';
import { View, Text, AccessibilityInfo, useWindowDimensions } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Button } from '@/components/ui/Button';
import { VeyrivoBrand } from '@/components/ui/VeyrivoBrand';
import { WelcomeCommitmentPreview } from '@/components/ui/WelcomeCommitmentPreview';
import { VEYRIVO_LOGO_BG } from '@/components/ui/VeyrivoLogo';
import { useAuthStore } from '@/store/authStore';
import { resolvePostAuthHref } from '@/lib/onboarding/postAuthRouting';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [reduceMotion, setReduceMotion] = useState(false);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);
  const accountOnboardingStatus = useAuthStore((s) => s.accountOnboardingStatus);
  const trainingSetupStatus = useAuthStore((s) => s.trainingSetupStatus);
  const onboardingProfile = useAuthStore((s) => s.onboardingProfile);

  const compact = height < 700;
  const spacerHeight = Math.min(
    Math.max(height * 0.055, compact ? 20 : 28),
    compact ? 40 : 56
  );

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  if (!isLoading && isAuthenticated) {
    return (
      <Redirect
        href={resolvePostAuthHref({
          accountOnboardingStatus,
          trainingSetupStatus,
          onboardingComplete,
          hasProfileProgress: !!(
            onboardingProfile.firstName?.trim() || onboardingProfile.username?.trim()
          ),
        })}
      />
    );
  }

  const enter = (delay: number) =>
    reduceMotion ? undefined : FadeInUp.duration(600).delay(delay);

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
        <Animated.View entering={enter(0)}>
          <View className={compact ? 'mb-4' : 'mb-6'}>
            <VeyrivoBrand markSize={compact ? 32 : 35} />
          </View>

          <Text
            className={`text-text-primary font-bold ${compact ? 'mb-3' : 'mb-3.5'}`}
            style={{
              fontSize: compact ? 30 : 36,
              lineHeight: compact ? 36 : 40,
              maxWidth: compact ? 268 : 292,
            }}
            accessibilityRole="header"
            maxFontSizeMultiplier={1.2}
          >
            The hardest part isn&apos;t the workout. It&apos;s showing up.
          </Text>

          <Text
            className={`text-body-lg text-text-secondary leading-[26px] ${compact ? 'mb-4' : 'mb-6'}`}
            style={{ maxWidth: 320 }}
            maxFontSizeMultiplier={1.25}
          >
            Veyrivo turns your training plan into daily commitments with built-in accountability.
          </Text>

          <WelcomeCommitmentPreview compact={compact} />
        </Animated.View>

        <View style={{ height: spacerHeight }} />

        <Animated.View entering={enter(80)} className="gap-3">
          <Button
            title="Start My Plan"
            size="lg"
            onPress={() => router.push('/(auth)/sign-up')}
            accessibilityLabel="Start My Plan"
            accessibilityHint="Create an account and begin plan setup and onboarding"
          />
          <Button
            title="Sign In"
            variant="outline"
            size="lg"
            onPress={() => router.push('/(auth)/sign-in')}
            accessibilityLabel="Sign In"
            accessibilityHint="Opens sign in"
          />
        </Animated.View>
      </View>
    </View>
  );
}

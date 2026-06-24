import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps, withTiming, useSharedValue, withDelay } from 'react-native-reanimated';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

function ringTypography(size: number) {
  if (size >= 120) {
    return { label: 'text-display', sublabel: 'text-caption' };
  }
  if (size >= 100) {
    return { label: 'text-title-lg', sublabel: 'text-caption' };
  }
  if (size >= 80) {
    return { label: 'text-title', sublabel: 'text-overline' };
  }
  return { label: 'text-body-lg font-semibold', sublabel: 'text-overline' };
}

export function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 8,
  label,
  sublabel,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const animatedProgress = useSharedValue(0);
  const typography = ringTypography(size);
  const inset = strokeWidth + 4;

  useEffect(() => {
    animatedProgress.value = withDelay(200, withTiming(Math.min(progress, 100) / 100, { duration: 1000 }));
  }, [progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animatedProgress.value),
  }));

  return (
    <View className="items-center justify-center" style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#2A2A2E"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#B8FF00"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
        />
      </Svg>
      <View
        pointerEvents="none"
        className="absolute items-center justify-center"
        style={{
          width: size,
          height: size,
          paddingHorizontal: inset,
        }}
      >
        {label ? (
          <Text className={cn(typography.label, 'text-text-primary font-bold text-center leading-none')}>
            {label}
          </Text>
        ) : null}
        {sublabel ? (
          <Text
            className={cn(typography.sublabel, 'text-text-secondary text-center mt-0.5')}
            numberOfLines={2}
          >
            {sublabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

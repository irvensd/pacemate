import { View, Text } from 'react-native';
import { cn } from '@/lib/utils';
import { VeyrivoLogo } from '@/components/ui/VeyrivoLogo';

interface VeyrivoBrandProps {
  /** V mark height / width in px */
  markSize?: number;
  className?: string;
  showWordmark?: boolean;
}

/** Horizontal lockup: V mark + VEYRIVO wordmark — matches brand mockup. */
export function VeyrivoBrand({ markSize = 46, className, showWordmark = true }: VeyrivoBrandProps) {
  return (
    <View
      className={cn('self-start flex-row items-center', className)}
      style={{ gap: markSize * 0.26 }}
      accessibilityRole="header"
      accessibilityLabel="Veyrivo"
    >
      <VeyrivoLogo size={markSize} />
      {showWordmark ? (
        <Text
          className="text-text-primary font-bold"
          style={{
            fontSize: markSize * 0.54,
            letterSpacing: markSize * 0.15,
            lineHeight: markSize * 0.62,
          }}
          accessibilityElementsHidden
        >
          VEYRIVO
        </Text>
      ) : null}
    </View>
  );
}

const VALUE_ITEMS = [
  'Builds your training plan',
  'Adapts week to week',
  'Keeps you accountable',
] as const;

export function WelcomeValueCard({ compact }: { compact?: boolean }) {
  return (
    <View className="rounded-2xl border border-white/8 bg-[#141416]/95 px-5 py-4">
      <Text className="text-overline text-text-tertiary uppercase tracking-[0.14em] mb-3.5">
        What Veyrivo does
      </Text>
      <View className={compact ? 'gap-2.5' : 'gap-3'}>
        {VALUE_ITEMS.map((item) => (
          <View key={item} className="flex-row items-center gap-3">
            <View className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
            <Text className="text-body text-text-primary/85 flex-1">{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

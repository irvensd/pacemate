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

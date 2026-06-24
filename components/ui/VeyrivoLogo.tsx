import { View, Image, type ImageStyle, type StyleProp } from 'react-native';

/** Matches baked-in background on the dark logo asset */
export const VEYRIVO_LOGO_BG = '#000000';

interface VeyrivoLogoProps {
  /** Square logo size */
  size?: number;
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
}

/** Dark V mark on black (1254 × 1254) — use on dark screens. */
export function VeyrivoLogo({ size, width, height, style }: VeyrivoLogoProps) {
  const side = size ?? width ?? height ?? 44;

  return (
    <View
      style={{
        width: width ?? side,
        height: height ?? side,
        backgroundColor: VEYRIVO_LOGO_BG,
        overflow: 'hidden',
      }}
    >
      <Image
        source={require('@/assets/images/Veyrivo-logo.png')}
        style={[{ width: '100%', height: '100%', resizeMode: 'contain' }, style]}
        accessibilityLabel="Veyrivo mark"
      />
    </View>
  );
}

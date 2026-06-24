import { View, Text } from 'react-native';
import { VeyrivoBrand } from '@/components/ui/VeyrivoBrand';
import type { ShareCardLayout } from '@/lib/recaps/annualRecapTypes';

interface ShareCardCanvasProps {
  layout: ShareCardLayout;
}

/** Fixed layout for view-shot capture — dark premium athletic styling. */
export function ShareCardCanvas({ layout }: ShareCardCanvasProps) {
  const scale = layout.width / 1080;
  return (
    <View
      style={{
        width: layout.width,
        height: layout.height,
        backgroundColor: '#0A0A0B',
        padding: 64 * scale,
        justifyContent: 'space-between',
      }}
    >
      <View>
        <Text
          style={{
            color: '#636366',
            fontSize: 28 * scale,
            letterSpacing: 4 * scale,
            marginBottom: 24 * scale,
          }}
        >
          {layout.titleLine}
        </Text>
        {layout.statLines.map((line) => (
          <Text
            key={line}
            style={{
              color: '#FFFFFF',
              fontSize: 48 * scale,
              fontWeight: '700',
              marginBottom: 16 * scale,
            }}
          >
            {line}
          </Text>
        ))}
      </View>
      {layout.showWordmark && (
        <View style={{ alignItems: 'flex-start' }}>
          <VeyrivoBrand markSize={56 * scale} />
        </View>
      )}
      <View
        style={{
          position: 'absolute',
          top: layout.height * 0.35,
          right: -40 * scale,
          width: 200 * scale,
          height: 200 * scale,
          borderRadius: 100 * scale,
          backgroundColor: 'rgba(184, 255, 0, 0.08)',
        }}
      />
    </View>
  );
}

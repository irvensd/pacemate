import { useRef, useState } from 'react';
import { View, Text, Switch, Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import { ShareCardCanvas } from './ShareCardCanvas';
import {
  buildShareCardLayout,
  defaultSharePrivacy,
} from '@/lib/recaps/shareCardGenerator';
import type { RecapStorySlide, ShareCardFormat } from '@/lib/recaps/annualRecapTypes';
import type { SharePrivacySettings } from '@/types';

interface ShareRecapSheetProps {
  visible: boolean;
  onClose: () => void;
  slide: RecapStorySlide;
  year: number;
  athleteName: string;
  onShared: (type: 'native_share' | 'exported_image') => Promise<void>;
}

const FORMATS: { value: ShareCardFormat; label: string; hint: string }[] = [
  { value: 'story', label: 'Story', hint: '1080 × 1920' },
  { value: 'feed', label: 'Feed', hint: '1080 × 1350' },
  { value: 'square', label: 'Square', hint: '1080 × 1080' },
];

export function ShareRecapSheet({
  visible,
  onClose,
  slide,
  year,
  athleteName,
  onShared,
}: ShareRecapSheetProps) {
  const captureViewRef = useRef<View>(null);
  const [format, setFormat] = useState<ShareCardFormat>('story');
  const [privacy, setPrivacy] = useState<SharePrivacySettings>(defaultSharePrivacy());
  const [exporting, setExporting] = useState(false);

  const layout = buildShareCardLayout(year, slide.sharePayload, format, privacy, athleteName);

  const togglePrivacy = (key: keyof SharePrivacySettings, value: boolean) => {
    setPrivacy((p) => ({ ...p, [key]: value }));
  };

  const exportAndShare = async () => {
    if (Platform.OS === 'web') {
      await onShared('exported_image');
      return;
    }
    setExporting(true);
    try {
      const uri = await captureRef(captureViewRef, {
        format: 'png',
        quality: 1,
        width: layout.width,
        height: layout.height,
      });
      const dest = `${FileSystem.cacheDirectory}veyrivo-year-in-motion-${Date.now()}.png`;
      await FileSystem.copyAsync({ from: uri, to: dest });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(dest, { mimeType: 'image/png', dialogTitle: 'Share Year in Motion' });
      }
      await onShared('exported_image');
    } finally {
      setExporting(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Share This Card">
      <Text className="text-caption text-text-secondary mb-3 uppercase tracking-wider">Format</Text>
      {FORMATS.map((f) => (
        <SelectableCard
          key={f.value}
          title={f.label}
          description={f.hint}
          selected={format === f.value}
          onPress={() => setFormat(f.value)}
          compact
        />
      ))}

      <Text className="text-caption text-text-secondary mb-2 mt-3 uppercase tracking-wider">Privacy</Text>
      <View className="gap-2 mb-4">
        {(
          [
            ['includeName', 'Include my name'],
            ['includeEventName', 'Include event name'],
            ['includeFinishTime', 'Include finish time'],
            ['includeExactTrainingNumbers', 'Include exact training numbers'],
          ] as const
        ).map(([key, label]) => (
          <View key={key} className="flex-row items-center justify-between py-1">
            <Text className="text-body text-text-primary">{label}</Text>
            <Switch
              value={privacy[key]}
              onValueChange={(v) => togglePrivacy(key, v)}
              trackColor={{ false: '#2A2A2E', true: '#B8FF00' }}
            />
          </View>
        ))}
      </View>

      <Button title={exporting ? 'Exporting…' : 'Share via…'} onPress={exportAndShare} disabled={exporting} />

      <View
        ref={captureViewRef}
        collapsable={false}
        style={{ position: 'absolute', left: -9999, top: 0, opacity: Platform.OS === 'web' ? 1 : 0 }}
      >
        <ShareCardCanvas layout={layout} />
      </View>
    </BottomSheet>
  );
}

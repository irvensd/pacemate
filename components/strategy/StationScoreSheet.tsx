import { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { BottomSheet, SelectOption } from '@/components/ui/BottomSheet';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { STATION_LABELS, type StationName } from '@/types';
import { STATION_SCORE_HINTS } from '@/lib/strategy/confidence';
import { formatDateKey } from '@/lib/utils';

interface StationScoreSheetProps {
  visible: boolean;
  onClose: () => void;
  initialStation?: StationName;
  onSave: (data: {
    station: StationName;
    scoreType: string;
    scoreValue: number;
    unit: string;
    recordedDate: string;
    note: string;
  }) => void;
}

const STATIONS = Object.keys(STATION_LABELS) as StationName[];

export function StationScoreSheet({
  visible,
  onClose,
  initialStation,
  onSave,
}: StationScoreSheetProps) {
  const [station, setStation] = useState<StationName>(initialStation ?? 'ski_erg');
  const [result, setResult] = useState('');
  const [date, setDate] = useState(formatDateKey(new Date()));
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible) {
      setStation(initialStation ?? 'ski_erg');
      setResult('');
      setDate(formatDateKey(new Date()));
      setNote('');
    }
  }, [visible, initialStation]);

  const hint = STATION_SCORE_HINTS[station];

  const handleSave = () => {
    const value = parseFloat(result);
    if (Number.isNaN(value)) return;
    onSave({
      station,
      scoreType: hint.scoreType,
      scoreValue: value,
      unit: hint.unit,
      recordedDate: date,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Log Station Score">
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">Station</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <View className="flex-row gap-2 flex-wrap">
            {STATIONS.filter((s) => s !== 'running').map((s) => (
              <SelectOption
                key={s}
                label={STATION_LABELS[s]}
                selected={station === s}
                onPress={() => setStation(s)}
              />
            ))}
          </View>
        </ScrollView>

        <Input label="Metric" value={hint.metric} editable={false} />
        <Input
          label="Result"
          placeholder={hint.placeholder}
          value={result}
          onChangeText={setResult}
          keyboardType="decimal-pad"
        />
        <Input label="Unit" value={hint.unit} editable={false} />
        <Input label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
        <Input label="Note (optional)" value={note} onChangeText={setNote} multiline />

        <Button title="Save Score" onPress={handleSave} className="mt-4 mb-4" />
      </ScrollView>
    </BottomSheet>
  );
}

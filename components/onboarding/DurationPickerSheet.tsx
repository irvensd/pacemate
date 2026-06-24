import { useState } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ChevronRight } from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import {
  formatDurationPickerValue,
  parseDurationToSeconds,
  secondsToDurationDate,
} from '@/lib/onboarding/timeFormat';

interface DurationPickerSheetProps {
  label: string;
  helper?: string;
  value?: string;
  onChange: (value: string | undefined) => void;
  allowNotSure?: boolean;
  onNotSure?: () => void;
}

export function DurationPickerSheet({
  label,
  helper,
  value,
  onChange,
  allowNotSure,
  onNotSure,
}: DurationPickerSheetProps) {
  const [open, setOpen] = useState(false);
  const seconds = parseDurationToSeconds(value);
  const [draft, setDraft] = useState(seconds ?? 4500);

  const openSheet = () => {
    setDraft(parseDurationToSeconds(value) ?? 4500);
    setOpen(true);
  };

  const save = () => {
    onChange(formatDurationPickerValue(draft));
    setOpen(false);
  };

  return (
    <>
      <View className="mb-4">
        <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
          {label}
        </Text>
        <Pressable
          onPress={openSheet}
          className="bg-surface border border-border rounded-xl px-4 py-3.5 flex-row items-center justify-between"
        >
          <Text className="text-body text-text-primary">{value || 'Set time'}</Text>
          <ChevronRight size={18} color="#636366" />
        </Pressable>
        {helper ? <Text className="text-caption text-text-tertiary mt-2">{helper}</Text> : null}
      </View>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title={label}>
        <DateTimePicker
          value={secondsToDurationDate(draft)}
          mode={Platform.OS === 'ios' ? 'countdown' : 'time'}
          display="spinner"
          onChange={(_, d) => {
            if (d) {
              const total = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
              setDraft(total);
            }
          }}
        />
        <Button title="Save" onPress={save} className="mt-4 mb-2" />
        <Button
          title="Clear target"
          variant="outline"
          onPress={() => {
            onChange(undefined);
            setOpen(false);
          }}
          className="mb-2"
        />
        {allowNotSure && onNotSure ? (
          <Button
            title="I'm not sure yet"
            variant="ghost"
            onPress={() => {
              onNotSure();
              setOpen(false);
            }}
          />
        ) : null}
      </BottomSheet>
    </>
  );
}

interface DurationDisplayFieldProps extends DurationPickerSheetProps {}

export function DurationDisplayField(props: DurationDisplayFieldProps) {
  return <DurationPickerSheet {...props} />;
}

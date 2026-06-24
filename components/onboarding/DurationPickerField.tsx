import { useState } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { formatDurationPickerValue, parseDurationToSeconds, secondsToDurationDate } from '@/lib/onboarding/timeFormat';

interface DurationPickerFieldProps {
  label: string;
  helper?: string;
  value?: string;
  onChange: (formatted: string | undefined) => void;
  visible?: boolean;
}

export function DurationPickerField({
  label,
  helper,
  value,
  onChange,
  visible = true,
}: DurationPickerFieldProps) {
  const [show, setShow] = useState(false);
  const seconds = parseDurationToSeconds(value);
  const dateVal = secondsToDurationDate(seconds ?? 4500);

  if (!visible) return null;

  const onPickerChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShow(false);
    if (selected) {
      const h = selected.getHours();
      const m = selected.getMinutes();
      const s = selected.getSeconds();
      const total = h * 3600 + m * 60 + s;
      onChange(formatDurationPickerValue(total));
    }
  };

  return (
    <View className="mb-4">
      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        {label}
      </Text>
      <Pressable
        onPress={() => setShow(true)}
        className="bg-surface border border-border rounded-lg px-4 py-3.5"
      >
        <Text className="text-body text-text-primary">{value || 'Set time'}</Text>
      </Pressable>
      {helper ? <Text className="text-caption text-text-tertiary mt-2">{helper}</Text> : null}
      {show && (
        <DateTimePicker
          value={dateVal}
          mode={Platform.OS === 'ios' ? 'countdown' : 'time'}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onPickerChange}
        />
      )}
      {Platform.OS === 'ios' && show && (
        <Pressable onPress={() => setShow(false)} className="mt-2">
          <Text className="text-caption text-accent font-semibold text-center">Done</Text>
        </Pressable>
      )}
    </View>
  );
}

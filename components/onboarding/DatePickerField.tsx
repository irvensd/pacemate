import { useState } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { formatDateKey } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface DatePickerFieldProps {
  value?: string;
  noDate: boolean;
  onChangeDate: (dateKey: string) => void;
  onToggleNoDate: (noDate: boolean) => void;
}

export function DatePickerField({ value, noDate, onChangeDate, onToggleNoDate }: DatePickerFieldProps) {
  const [show, setShow] = useState(false);
  const dateValue = value ? new Date(value + 'T12:00:00') : new Date();

  const onPickerChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShow(false);
    if (selected) {
      onChangeDate(formatDateKey(selected));
      onToggleNoDate(false);
    }
  };

  return (
    <View className="mb-4">
      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Event Date
      </Text>
      {!noDate && (
        <Pressable
          onPress={() => setShow(true)}
          className="bg-surface border border-border rounded-lg px-4 py-3.5 mb-2"
        >
          <Text className="text-body text-text-primary">{value || 'Select date'}</Text>
        </Pressable>
      )}
      <Pressable onPress={() => onToggleNoDate(!noDate)}>
        <Text className={cn('text-caption font-semibold', noDate ? 'text-accent' : 'text-text-secondary')}>
          I don&apos;t have a date yet
        </Text>
      </Pressable>
      {noDate && (
        <Text className="text-caption text-text-tertiary mt-2">
          We&apos;ll build a flexible rolling plan.
        </Text>
      )}
      {show && !noDate && (
        <DateTimePicker
          value={dateValue}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          minimumDate={new Date()}
          onChange={onPickerChange}
        />
      )}
      {Platform.OS === 'ios' && show && !noDate && (
        <Pressable onPress={() => setShow(false)} className="mt-2">
          <Text className="text-caption text-accent font-semibold text-center">Done</Text>
        </Pressable>
      )}
    </View>
  );
}

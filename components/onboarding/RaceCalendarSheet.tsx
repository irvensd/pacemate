import { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import {
  addMonths,
  dateKeyFromParts,
  formatReadableDate,
  isPastDateKey,
  isTodayDateKey,
  parseDateKey,
} from '@/lib/onboarding/dateFormat';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface RaceCalendarSheetProps {
  visible: boolean;
  selectedDate?: string;
  onClose: () => void;
  onSelect: (dateKey: string) => void;
  onClear: () => void;
  onNoDateYet: () => void;
}

export function RaceCalendarSheet({
  visible,
  selectedDate,
  onClose,
  onSelect,
  onClear,
  onNoDateYet,
}: RaceCalendarSheetProps) {
  const initial = selectedDate ? parseDateKey(selectedDate) : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [pending, setPending] = useState(selectedDate);

  const monthLabel = useMemo(
    () => new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [viewYear, viewMonth]
  );

  const cells = useMemo(() => {
    const firstDow = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const items: ({ day: number } | null)[] = [];
    for (let i = 0; i < firstDow; i++) items.push(null);
    for (let d = 1; d <= daysInMonth; d++) items.push({ day: d });
    return items;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = addMonths(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  };

  const handleDone = () => {
    if (pending) onSelect(pending);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Race date">
      <View className="flex-row items-center justify-between mb-2">
        <Pressable onPress={() => shiftMonth(-1)} hitSlop={12} className="p-2">
          <ChevronLeft size={22} color="#FFFFFF" />
        </Pressable>
        <Pressable
          onPress={() => setViewYear((y) => y - 1)}
          hitSlop={8}
          className="px-2 py-1"
        >
          <Text className="text-caption text-text-tertiary">{viewYear - 1}</Text>
        </Pressable>
        <Text className="text-body text-text-primary font-semibold">{monthLabel}</Text>
        <Pressable
          onPress={() => setViewYear((y) => y + 1)}
          hitSlop={8}
          className="px-2 py-1"
        >
          <Text className="text-caption text-text-tertiary">{viewYear + 1}</Text>
        </Pressable>
        <Pressable onPress={() => shiftMonth(1)} hitSlop={12} className="p-2">
          <ChevronRight size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <View className="flex-row mb-2">
        {WEEKDAYS.map((d) => (
          <View key={d} className="flex-1 items-center py-1">
            <Text className="text-caption text-text-tertiary">{d}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row flex-wrap mb-4">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <View key={`e-${idx}`} className="w-[14.28%] aspect-square" />;
          }
          const key = dateKeyFromParts(viewYear, viewMonth, cell.day);
          const disabled = isPastDateKey(key) && !isTodayDateKey(key);
          const selected = pending === key;
          const today = isTodayDateKey(key);

          return (
            <Pressable
              key={key}
              disabled={disabled}
              onPress={() => setPending(key)}
              className="w-[14.28%] aspect-square items-center justify-center p-0.5"
            >
              <View
                className={cn(
                  'w-full h-full rounded-full items-center justify-center',
                  selected && 'bg-accent',
                  !selected && today && 'border border-accent/50',
                  disabled && 'opacity-30'
                )}
              >
                <Text
                  className={cn(
                    'text-caption font-medium',
                    selected ? 'text-background font-bold' : 'text-text-primary'
                  )}
                >
                  {cell.day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {pending ? (
        <Text className="text-caption text-text-secondary text-center mb-4">
          {formatReadableDate(pending)}
        </Text>
      ) : null}

      <Button title="Done" onPress={handleDone} className="mb-3" />
      <Button
        title="Clear date"
        variant="outline"
        onPress={() => {
          setPending(undefined);
          onClear();
          onClose();
        }}
        className="mb-2"
      />
      <Button
        title="I don't have a date yet"
        variant="ghost"
        onPress={() => {
          onNoDateYet();
          onClose();
        }}
      />
    </BottomSheet>
  );
}

import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Calendar, ChevronRight } from 'lucide-react-native';
import { RaceCalendarSheet } from './RaceCalendarSheet';
import { formatDaysAway, formatReadableDate } from '@/lib/onboarding/dateFormat';

interface RaceDateCardProps {
  dateKey?: string;
  noDate: boolean;
  onSelectDate: (dateKey: string) => void;
  onClear: () => void;
  onNoDateYet: () => void;
}

export function RaceDateCard({ dateKey, noDate, onSelectDate, onClear, onNoDateYet }: RaceDateCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        className="bg-surface border border-border rounded-xl px-4 py-4 mb-4 flex-row items-center"
      >
        <View className="w-10 h-10 rounded-lg bg-accent-dim items-center justify-center mr-3">
          <Calendar size={20} color="#B8FF00" />
        </View>
        <View className="flex-1">
          {noDate || !dateKey ? (
            <>
              <Text className="text-body text-text-primary font-semibold">No race date yet</Text>
              <Text className="text-caption text-text-secondary mt-1">
                Veyrivo will build a flexible rolling plan.
              </Text>
            </>
          ) : (
            <>
              <Text className="text-body text-text-primary font-semibold">{formatReadableDate(dateKey)}</Text>
              <Text className="text-caption text-accent mt-1">{formatDaysAway(dateKey)}</Text>
            </>
          )}
        </View>
        <ChevronRight size={20} color="#636366" />
      </Pressable>

      <RaceCalendarSheet
        visible={open}
        selectedDate={dateKey}
        onClose={() => setOpen(false)}
        onSelect={onSelectDate}
        onClear={onClear}
        onNoDateYet={onNoDateYet}
      />
    </>
  );
}

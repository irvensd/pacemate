import { useState } from 'react';
import { Text, Pressable } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { cn } from '@/lib/utils';
import type { CompetitionDivision } from '@/types';

const DIVISIONS: { value: CompetitionDivision | 'not_sure'; label: string }[] = [
  { value: 'men_open', label: 'Men Open' },
  { value: 'women_open', label: 'Women Open' },
  { value: 'men_pro', label: 'Men Pro' },
  { value: 'women_pro', label: 'Women Pro' },
  { value: 'not_sure', label: 'Not sure yet' },
];

interface DivisionPickerProps {
  value?: CompetitionDivision | 'not_sure';
  onChange: (value: CompetitionDivision | 'not_sure') => void;
}

export function DivisionPicker({ value, onChange }: DivisionPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = DIVISIONS.find((d) => d.value === value);

  return (
    <>
      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Competition Division
      </Text>
      <Pressable
        onPress={() => setOpen(true)}
        className="bg-surface border border-border rounded-lg px-4 py-3.5 mb-4 flex-row items-center justify-between"
      >
        <Text className={cn('text-body', selected ? 'text-text-primary' : 'text-text-tertiary')}>
          {selected?.label ?? 'Select division'}
        </Text>
        <ChevronDown size={18} color="#888888" />
      </Pressable>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Competition division">
        {DIVISIONS.map((opt) => (
          <Pressable
            key={opt.value}
            onPress={() => {
              onChange(opt.value);
              setOpen(false);
            }}
            className={cn(
              'px-4 py-3.5 border-b border-border',
              value === opt.value && 'bg-accent-dim'
            )}
          >
            <Text
              className={cn(
                'text-body',
                value === opt.value ? 'text-accent font-semibold' : 'text-text-primary'
              )}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </BottomSheet>
    </>
  );
}

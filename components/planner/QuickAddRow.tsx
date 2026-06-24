import { View, Text, ScrollView, Pressable } from 'react-native';
import { QUICK_ADD_TYPES, getQuickAddTypesForFormat, getWorkoutTypeLabel } from '@/lib/planner/helpers';
import type { WorkoutType } from '@/types';

interface QuickAddRowProps {
  onSelect: (type: WorkoutType) => void;
  types?: WorkoutType[];
}

export function QuickAddRow({ onSelect, types = QUICK_ADD_TYPES }: QuickAddRowProps) {
  return (
    <View className="mb-4">
      <Text className="text-caption text-text-secondary font-medium uppercase tracking-wider mb-2 px-1">
        Quick Add
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2 px-1">
          {types.map((type) => (
            <Pressable
              key={type}
              onPress={() => onSelect(type)}
              className="px-3.5 py-2 rounded-lg border bg-surface border-border"
            >
              <Text className="text-caption text-text-primary font-medium">
                {getWorkoutTypeLabel(type)}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

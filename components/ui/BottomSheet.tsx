import { View, Text, Pressable, Modal } from 'react-native';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable className="flex-1 bg-black/60 justify-end" onPress={onClose}>
        <Pressable
          className="bg-surface-elevated rounded-t-2xl border-t border-border"
          style={{ paddingBottom: insets.bottom + 16 }}
          onPress={(e) => e.stopPropagation()}
        >
          <View className="items-center pt-3 pb-2">
            <View className="w-10 h-1 rounded-full bg-border" />
          </View>
          {title && (
            <View className="flex-row items-center justify-between px-5 pb-4">
              <Text className="text-title text-text-primary font-semibold">{title}</Text>
              <Pressable onPress={onClose} hitSlop={12}>
                <X size={22} color="#A1A1A6" />
              </Pressable>
            </View>
          )}
          <View className="px-5">{children}</View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface SelectOptionProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
}

export function SelectOption({ label, selected, onPress }: SelectOptionProps) {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        'py-3.5 px-4 rounded-lg mb-2 border',
        selected ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
      )}
    >
      <Text className={cn('text-body', selected ? 'text-accent font-semibold' : 'text-text-primary')}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ChipSelect({
  options,
  selected,
  onSelect,
}: {
  options: { label: string; value: string }[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((opt) => (
        <Pressable
          key={opt.value}
          onPress={() => onSelect(opt.value)}
          className={cn(
            'px-4 py-2.5 rounded-lg border',
            selected === opt.value
              ? 'bg-accent-dim border-accent/40'
              : 'bg-surface border-border'
          )}
        >
          <Text
            className={cn(
              'text-body',
              selected === opt.value ? 'text-accent font-semibold' : 'text-text-secondary'
            )}
          >
            {opt.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

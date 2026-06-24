import { View, ScrollView, Text, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

interface ScreenContainerProps extends ScrollViewProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  className?: string;
  /** @deprecated Top inset is handled by ScreenHeader. Kept for compatibility. */
  noSafeTop?: boolean;
}

export function ScreenContainer({
  children,
  scroll = true,
  padded = true,
  className,
  noSafeTop: _noSafeTop = true,
  ...props
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  const content = (
    <View
      className={cn('flex-1 bg-background', padded && 'px-4', className)}
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}
    >
      {children}
    </View>
  );

  if (!scroll) {
    return <View className="flex-1 bg-background">{content}</View>;
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      {...props}
    >
      {content}
    </ScrollView>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View className="flex-row items-center justify-between mb-3 mt-6">
      <Text className="text-title text-text-primary font-semibold">{title}</Text>
      {action}
    </View>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <View className="items-center justify-center py-12 px-6">
      <Text className="text-title text-text-primary font-semibold text-center mb-2">{title}</Text>
      <Text className="text-body text-text-secondary text-center mb-6">{description}</Text>
      {action}
    </View>
  );
}

export function MetricTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <View className="flex-1 bg-surface border border-border rounded-lg p-3 items-center">
      <Text className={cn('text-title font-bold', accent ? 'text-accent' : 'text-text-primary')}>
        {value}
      </Text>
      <Text className="text-caption text-text-secondary mt-1 text-center">{label}</Text>
    </View>
  );
}

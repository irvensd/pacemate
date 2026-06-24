import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

interface ToastProps {
  message: string;
  visible: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

export function Toast({ message, visible, actionLabel, onAction }: ToastProps) {
  const insets = useSafeAreaInsets();

  if (!visible) return null;

  return (
    <View
      className="absolute left-4 right-4 z-50"
      style={{ bottom: insets.bottom + 16 }}
      pointerEvents="box-none"
    >
      <View className="bg-surface-elevated border border-border rounded-xl px-4 py-3 flex-row items-center justify-between shadow-lg">
        <Text className="text-body text-text-primary flex-1 mr-3">{message}</Text>
        {actionLabel && onAction && (
          <Pressable onPress={onAction} hitSlop={8}>
            <Text className="text-body text-accent font-semibold">{actionLabel}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Fixed header + scroll body layout with consistent safe areas */
export function ScreenLayout({
  header,
  children,
  footer,
  className,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View className={cn('flex-1 bg-background', className)}>
      {header}
      <View className="flex-1">{children}</View>
      {footer}
      {footer ? null : <View style={{ height: insets.bottom > 0 ? 0 : 8 }} />}
    </View>
  );
}

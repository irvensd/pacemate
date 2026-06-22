import { View, Text, Pressable } from 'react-native';
import { ChevronLeft, Bell } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

interface ScreenHeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  showNotifications?: boolean;
  rightAction?: React.ReactNode;
  className?: string;
  large?: boolean;
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = false,
  showNotifications = false,
  rightAction,
  className,
  large = false,
}: ScreenHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className={cn('px-4 pb-4', className)} style={{ paddingTop: insets.top + 8 }}>
      <View className="flex-row items-center justify-between mb-1">
        {showBack ? (
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-surface border border-border items-center justify-center"
            hitSlop={8}
          >
            <ChevronLeft size={22} color="#FFFFFF" />
          </Pressable>
        ) : (
          <View className="w-10" />
        )}
        <View className="flex-row items-center gap-2">
          {rightAction}
          {showNotifications && (
            <Pressable
              onPress={() => router.push('/notifications')}
              className="w-10 h-10 rounded-full bg-surface border border-border items-center justify-center"
            >
              <Bell size={20} color="#FFFFFF" />
            </Pressable>
          )}
        </View>
      </View>
      {title && (
        <Text className={cn(large ? 'text-display' : 'text-title-lg', 'text-text-primary font-bold mt-2')}>
          {title}
        </Text>
      )}
      {subtitle && (
        <Text className="text-body text-text-secondary mt-1">{subtitle}</Text>
      )}
    </View>
  );
}

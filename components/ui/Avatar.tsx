import { View, Text, Image } from 'react-native';
import { User } from 'lucide-react-native';
import { cn } from '@/lib/utils';

interface AvatarProps {
  uri?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: { container: 'w-8 h-8', text: 'text-caption', icon: 14 },
  md: { container: 'w-10 h-10', text: 'text-body', icon: 18 },
  lg: { container: 'w-14 h-14', text: 'text-title', icon: 24 },
  xl: { container: 'w-20 h-20', text: 'text-title-lg', icon: 32 },
};

export function Avatar({ uri, name, size = 'md', className }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const s = sizeMap[size];

  if (uri) {
    return (
      <Image
        source={{ uri }}
        className={cn(s.container, 'rounded-full', className)}
      />
    );
  }

  return (
    <View
      className={cn(
        s.container,
        'rounded-full bg-surface-elevated border border-border items-center justify-center',
        className
      )}
    >
      {initials ? (
        <Text className={cn(s.text, 'text-accent font-semibold')}>{initials}</Text>
      ) : (
        <User size={s.icon} color="#A1A1A6" />
      )}
    </View>
  );
}

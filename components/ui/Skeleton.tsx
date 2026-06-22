import { View } from 'react-native';
import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  width?: number | `${number}%`;
  height?: number;
}

export function Skeleton({ className, width = '100%', height = 16 }: SkeletonProps) {
  return (
    <View
      className={cn('bg-surface-elevated rounded-md', className)}
      style={{ width, height }}
    />
  );
}

export function SkeletonCard() {
  return (
    <View className="bg-surface border border-border rounded-xl p-4 mb-3">
      <Skeleton height={20} width="60%" className="mb-3" />
      <Skeleton height={14} width="40%" className="mb-4" />
      <Skeleton height={48} />
    </View>
  );
}

export function HomeScreenSkeleton() {
  return (
    <View className="px-4 pt-2">
      <Skeleton height={28} width="70%" className="mb-2" />
      <Skeleton height={16} width="50%" className="mb-6" />
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
}

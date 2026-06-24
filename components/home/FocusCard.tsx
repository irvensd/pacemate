import { View, Text, Pressable } from 'react-native';
import { ChevronRight, Target } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';

export function FocusCard({ message, title = 'Your Focus This Week' }: { message: string; title?: string }) {
  return (
    <Card variant="accent" className="flex-row items-start gap-3 mb-4">
      <View className="w-9 h-9 rounded-lg bg-accent/20 items-center justify-center">
        <Target size={18} color="#B8FF00" />
      </View>
      <View className="flex-1">
        <Text className="text-overline text-accent uppercase mb-1">{title}</Text>
        <Text className="text-body text-text-primary leading-6">{message}</Text>
      </View>
    </Card>
  );
}

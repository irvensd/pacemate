import { View, Text, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { useAccountabilityHomeItems } from '@/hooks/useAccountability';
import { ACCOUNTABILITY_COPY } from '@/lib/accountability/copy';

export function AccountabilitySection() {
  const items = useAccountabilityHomeItems();
  const router = useRouter();

  if (items.length === 0) return null;

  return (
    <Card className="mb-4 py-3">
      <Text className="text-overline text-text-tertiary uppercase mb-2">
        {ACCOUNTABILITY_COPY.homeSectionTitle}
      </Text>
      {items.map((item) => (
        <Pressable
          key={item.id}
          onPress={() =>
            router.push({
              pathname: item.route,
              params: item.params,
            })
          }
          className="flex-row items-center py-2"
        >
          <Text className="text-body text-text-primary flex-1" numberOfLines={2}>
            {item.message}
          </Text>
          <ChevronRight size={18} color="#636366" />
        </Pressable>
      ))}
    </Card>
  );
}

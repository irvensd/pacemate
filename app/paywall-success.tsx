import { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, Crown } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProBadge } from '@/components/subscription/ProBadge';
import { useSubscription } from '@/hooks/useSubscription';
import { BILLING_LABELS } from '@/types';

export default function PaywallSuccessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { crewName, billingOption } = useSubscription();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const billingLabel = billingOption ? BILLING_LABELS[billingOption] : 'Veyrivo Pro';

  const unlocked = [
    'Advanced Strategy',
    'Full Crew insights',
    'Up to 12 members',
  ];

  return (
    <View className="flex-1 bg-background">
      <LinearGradient
        colors={['rgba(184,255,0,0.15)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 320 }}
      />
      <View className="flex-1 px-6 justify-center" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}>
        <View className="items-center mb-8">
          <View className="w-20 h-20 rounded-3xl bg-accent items-center justify-center mb-5">
            <Crown size={36} color="#0A0A0B" />
          </View>
          <ProBadge className="mb-3" />
          <Text className="text-display text-text-primary font-bold text-center mb-2">
            Veyrivo Pro is active
          </Text>
          <Text className="text-title text-text-secondary text-center">
            for {crewName}.
          </Text>
          <Text className="text-body text-accent mt-2">{billingLabel}</Text>
        </View>

        <Card className="mb-8">
          <Text className="text-overline text-text-tertiary uppercase mb-3">What unlocked</Text>
          {unlocked.map((item) => (
            <View key={item} className="flex-row items-center gap-2 py-1.5">
              <Check size={16} color="#B8FF00" />
              <Text className="text-body text-text-primary">{item}</Text>
            </View>
          ))}
        </Card>

        <Button
          title="Explore Pro Features"
          size="lg"
          onPress={() => router.replace('/(tabs)/strategy')}
        />
        <Pressable onPress={() => router.back()} className="mt-4 py-3">
          <Text className="text-body text-text-secondary text-center">Done</Text>
        </Pressable>

        <Text className="text-caption text-text-tertiary text-center mt-6">
          Demo mode only. No payment will be charged.
        </Text>
      </View>
    </View>
  );
}

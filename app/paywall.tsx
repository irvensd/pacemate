import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, Crown, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { cn } from '@/lib/utils';

type PlanOption = 'monthly' | 'yearly' | 'race_pass';

const FREE_FEATURES = [
  'One race prep cycle',
  'One partner connection',
  'Basic check-ins',
  'Basic team feed',
  'Race countdown',
];

const PRO_FEATURES = [
  'Advanced race strategy planner',
  'Station split recommendations',
  'Partner readiness score',
  'Full race-day plan',
  'Detailed performance history',
  'Unlimited race prep cycles',
  'Advanced accountability insights',
  'Priority team notifications',
];

export default function PaywallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setPlan = useSubscriptionStore((s) => s.setPlan);
  const [selected, setSelected] = useState<PlanOption>('yearly');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const plan = selected === 'race_pass' ? 'race_pass' : 'pro';
    await setPlan(plan);
    setLoading(false);
    router.back();
  };

  const prices: Record<PlanOption, { label: string; price: string; sub: string; badge?: string }> = {
    monthly: { label: 'Monthly', price: '$7.99', sub: '/month' },
    yearly: { label: 'Yearly', price: '$39.99', sub: '/year', badge: 'Save 58%' },
    race_pass: { label: '12-Week Pass', price: '$29.99', sub: 'per team' },
  };

  return (
    <View className="flex-1 bg-background">
      <LinearGradient
        colors={['rgba(184,255,0,0.1)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
      />
      <View style={{ paddingTop: insets.top + 8 }} className="px-4">
        <Pressable onPress={() => router.back()} className="self-end p-2">
          <X size={24} color="#A1A1A6" />
        </Pressable>
      </View>

      <View className="flex-1 px-6" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="items-center mb-6">
          <View className="w-14 h-14 rounded-2xl bg-accent items-center justify-center mb-4">
            <Crown size={28} color="#0A0A0B" />
          </View>
          <Text className="text-display text-text-primary font-bold text-center">PaceMate Pro</Text>
          <Text className="text-body text-text-secondary text-center mt-2">
            Unlock your team's full race prep potential
          </Text>
        </View>

        <View className="flex-row gap-2 mb-4">
          {(Object.keys(prices) as PlanOption[]).map((key) => (
            <Pressable
              key={key}
              onPress={() => setSelected(key)}
              className={cn(
                'flex-1 rounded-xl border p-3',
                selected === key ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
              )}
            >
              {prices[key].badge && (
                <Text className="text-overline text-accent mb-1">{prices[key].badge}</Text>
              )}
              <Text className={cn('text-caption font-semibold', selected === key ? 'text-accent' : 'text-text-secondary')}>
                {prices[key].label}
              </Text>
              <Text className="text-title text-text-primary font-bold">{prices[key].price}</Text>
              <Text className="text-caption text-text-tertiary">{prices[key].sub}</Text>
            </Pressable>
          ))}
        </View>

        <Card className="mb-4">
          {PRO_FEATURES.map((f) => (
            <View key={f} className="flex-row items-center gap-2 py-1.5">
              <Check size={16} color="#B8FF00" />
              <Text className="text-body text-text-primary flex-1">{f}</Text>
            </View>
          ))}
        </Card>

        <Text className="text-caption text-text-tertiary mb-4">
          Free plan includes: {FREE_FEATURES.join(', ')}.
        </Text>

        <Button title="Start Pro — Demo" onPress={handleSubscribe} loading={loading} size="lg" />
        <Button title="Continue with Free" variant="ghost" onPress={() => router.back()} className="mt-2" />

        <Text className="text-caption text-text-tertiary text-center mt-4">
          RevenueCat integration ready — no payment charged in demo.
        </Text>
      </View>
    </View>
  );
}

import { ScrollView, Pressable, Text, View } from 'react-native';
import { useSoloRaceCycle, useSoloRaceCycles } from '@/hooks/useTrainingMode';
import { useSubscription } from '@/hooks/useSubscription';
import { useAuthStore } from '@/store/authStore';
import { SOLO_EVENT_TYPE_LABELS } from '@/types';
import { cn, daysUntil } from '@/lib/utils';
import { canSwitchRaceCycles } from '@/lib/subscription/features';

export function RaceCycleSwitcher() {
  const cycles = useSoloRaceCycles();
  const active = useSoloRaceCycle();
  const { plan } = useSubscription();
  const switchActiveRaceCycle = useAuthStore((s) => s.switchActiveRaceCycle);

  if (!canSwitchRaceCycles(plan, cycles.length)) return null;

  return (
    <View className="mb-4">
      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Your Races
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2 pr-1">
          {cycles.map((c) => {
            const isActive = c.id === active?.id;
            const days = c.event_date ? daysUntil(c.event_date) : null;
            return (
              <Pressable
                key={c.id}
                onPress={() => {
                  if (!isActive) switchActiveRaceCycle(c.id);
                }}
                className={cn(
                  'rounded-xl border px-4 py-3 min-w-[148px] max-w-[200px]',
                  isActive ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                )}
              >
                <Text
                  className={cn(
                    'text-body font-semibold',
                    isActive ? 'text-accent' : 'text-text-primary'
                  )}
                  numberOfLines={2}
                >
                  {c.event_name}
                </Text>
                <Text className="text-caption text-text-secondary mt-0.5">
                  {SOLO_EVENT_TYPE_LABELS[c.event_type]}
                </Text>
                <Text className="text-caption text-text-tertiary mt-1">
                  {days !== null ? `${days} days out` : 'Flexible plan'}
                  {isActive ? ' · Viewing' : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

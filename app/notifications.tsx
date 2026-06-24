import { View, Text, Pressable } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useAccountabilityNotificationPreference } from '@/hooks/useAccountability';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import type { AccountabilityNotificationPreference } from '@/types';

const PREFERENCE_OPTIONS: { value: AccountabilityNotificationPreference; label: string; hint: string }[] = [
  { value: 'all', label: 'All reminders', hint: 'Before and after accountability sessions' },
  { value: 'important_only', label: 'Important only', hint: 'Train With Me and completion checks' },
  { value: 'none', label: 'No accountability reminders', hint: 'In-app notifications still appear' },
];

export default function NotificationsScreen() {
  const setAccountabilityNotificationPreference = useAuthStore(
    (s) => s.setAccountabilityNotificationPreference
  );
  const user = useCurrentUser();
  const preference = useAccountabilityNotificationPreference();

  if (!user) return null;

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Notifications" showBack />

      <Text className="text-overline text-text-tertiary uppercase mb-2 px-4">Accountability reminders</Text>
      <View className="px-4 mb-4">
        {PREFERENCE_OPTIONS.map((opt) => (
          <SelectableCard
            key={opt.value}
            title={opt.label}
            description={opt.hint}
            selected={preference === opt.value}
            onPress={() => setAccountabilityNotificationPreference(opt.value)}
            compact
          />
        ))}
      </View>

      <Text className="text-body text-text-secondary text-center mt-4 px-4">
        Workout and crew notifications will appear here as they arrive.
      </Text>
    </ScreenContainer>
  );
}

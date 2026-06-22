import { View, Text, Switch, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/appStore';

export default function SettingsScreen() {
  const router = useRouter();
  const colorScheme = useAppStore((s) => s.colorScheme);
  const setColorScheme = useAppStore((s) => s.setColorScheme);
  const isDark = colorScheme === 'dark';

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Settings" showBack />

      <Card className="mb-3 flex-row items-center justify-between py-3">
        <Text className="text-body text-text-primary">Dark Mode</Text>
        <Switch
          value={isDark}
          onValueChange={(v) => setColorScheme(v ? 'dark' : 'light')}
          trackColor={{ false: '#2A2A2E', true: '#B8FF00' }}
          thumbColor="#FFFFFF"
        />
      </Card>

      <Pressable onPress={() => router.push('/race-settings')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Race Settings</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push('/notifications')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Notification Preferences</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push('/paywall')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Subscription</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>

      <Card className="mt-4 py-3">
        <Text className="text-caption text-text-tertiary text-center">
          PaceMate v1.0.0 · Demo Mode Active
        </Text>
      </Card>
    </ScreenContainer>
  );
}

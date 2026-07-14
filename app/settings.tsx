import { View, Text, Switch, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { VeyrivoBrand } from '@/components/ui/VeyrivoBrand';
import { useAppStore } from '@/store/appStore';
import { useSubscription } from '@/hooks/useSubscription';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';

export default function SettingsScreen() {
  const router = useRouter();
  const colorScheme = useAppStore((s) => s.colorScheme);
  const setColorScheme = useAppStore((s) => s.setColorScheme);
  const isDark = colorScheme === 'dark';
  const { isPro } = useSubscription();
  const signOut = useAuthStore((s) => s.signOut);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);

  const confirmDeleteAccount = () => {
    Alert.alert(
      'Delete account?',
      'This permanently removes your profile and training data on this account. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount();
              router.replace('/(auth)/welcome');
            } catch (e) {
              Alert.alert(
                'Could not delete account',
                e instanceof Error ? e.message : 'Please try again.'
              );
            }
          },
        },
      ]
    );
  };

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

      <Pressable onPress={() => router.push('/training-standards')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Training Standards</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push(isPro ? '/crew-plan' : '/paywall')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Subscription</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push('/year-in-motion')}>
        <Card className="mb-3 flex-row items-center py-3.5">
          <Text className="text-body text-text-primary flex-1">Your Year in Motion</Text>
          <ChevronRight size={18} color="#636366" />
        </Card>
      </Pressable>

      <View className="mt-8 items-center">
        <VeyrivoBrand markSize={32} />
        <Text className="text-caption text-text-tertiary mt-2">Veyrivo · v1.0.0</Text>
      </View>

      <Button
        title="Sign Out"
        variant="outline"
        className="mt-6"
        onPress={async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        }}
      />

      <Button
        title="Delete Account"
        variant="danger"
        className="mt-3"
        onPress={confirmDeleteAccount}
      />
    </ScreenContainer>
  );
}

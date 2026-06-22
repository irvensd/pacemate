import { View, Text, Pressable } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { formatRelativeTime } from '@/lib/utils';

export default function NotificationsScreen() {
  const demoState = useAuthStore((s) => s.demoState);
  const updateDemoState = useAuthStore((s) => s.updateDemoState);
  const user = useCurrentUser();

  if (!demoState || !user) return null;

  const notifications = demoState.notifications.filter((n) => n.profile_id === user.id);

  const markRead = async (id: string) => {
    await updateDemoState((state) => ({
      ...state,
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read_at: new Date().toISOString() } : n
      ),
    }));
  };

  const markAllRead = async () => {
    await updateDemoState((state) => ({
      ...state,
      notifications: state.notifications.map((n) =>
        n.profile_id === user.id && !n.read_at
          ? { ...n, read_at: new Date().toISOString() }
          : n
      ),
    }));
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader
        title="Notifications"
        showBack
        rightAction={
          <Pressable onPress={markAllRead}>
            <Text className="text-caption text-accent">Mark all read</Text>
          </Pressable>
        }
      />

      {notifications.length === 0 ? (
        <Text className="text-body text-text-secondary text-center mt-8">No notifications yet.</Text>
      ) : (
        notifications.map((n) => (
          <Pressable key={n.id} onPress={() => markRead(n.id)}>
            <Card className={`mb-2 py-3 ${!n.read_at ? 'border-accent/30' : ''}`}>
              <Text className="text-body text-text-primary font-semibold">{n.title}</Text>
              <Text className="text-body text-text-secondary mt-1">{n.body}</Text>
              <Text className="text-caption text-text-tertiary mt-2">
                {formatRelativeTime(n.created_at)}
              </Text>
            </Card>
          </Pressable>
        ))
      )}
    </ScreenContainer>
  );
}

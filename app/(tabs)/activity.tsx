import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryState } from '@/components/ui/QueryState';
import { ActivityPreview } from '@/components/activity/ActivityItem';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { useCurrentUser } from '@/hooks/useTeamData';

export default function ActivityScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const { data, isLoading, isError, refetch } = useAppDataSnapshot();

  const items = data?.activityFeed ?? [];
  const hasActivity = items.length > 0;

  return (
    <ScreenContainer>
      <ScreenHeader title="Activity" subtitle="Your training updates" large />
      <QueryState
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        errorMessage="Could not load activity."
      >
        {!hasActivity ? (
          <EmptyState
            title="No activity yet."
            description="Your completed sessions and accountability updates will appear here."
            actionLabel="Plan a Session"
            onAction={() => router.push('/plan-week')}
          />
        ) : (
          <View className="pb-8">
            <ActivityPreview items={items} profiles={data?.profiles ?? (user ? [user] : [])} />
          </View>
        )}
      </QueryState>
    </ScreenContainer>
  );
}

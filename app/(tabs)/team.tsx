import { View } from 'react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';

export default function TeamScreen() {
  return (
    <ScreenContainer>
      <ScreenHeader title="Crew" subtitle="Train together" large />
      <View className="flex-1 justify-center">
        <EmptyState
          title="No crew yet"
          description="Crew training and shared plans are coming in a future update. For now, focus on your solo race plan."
        />
      </View>
    </ScreenContainer>
  );
}

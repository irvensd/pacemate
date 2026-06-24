import { View, Text } from 'react-native';
import { Users, ShieldCheck } from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import { ACCOUNTABILITY_COPY } from '@/lib/accountability/copy';
import type { WorkoutInviteType } from '@/types';

interface InviteTypeSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: WorkoutInviteType) => void;
}

export function InviteTypeSheet({ visible, onClose, onSelect }: InviteTypeSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={ACCOUNTABILITY_COPY.inviteAction}>
      <View className="mb-2">
        <View className="flex-row items-center gap-2 mb-3">
          <Users size={18} color="#B8FF00" />
          <Text className="text-caption text-text-secondary">Choose how you want support</Text>
        </View>
        <SelectableCard
          title={ACCOUNTABILITY_COPY.trainWithMeTitle}
          description={ACCOUNTABILITY_COPY.trainWithMeDescription}
          onPress={() => {
            onSelect('train_together');
            onClose();
          }}
          featured
        />
        <SelectableCard
          title={ACCOUNTABILITY_COPY.keepAccountableTitle}
          description={ACCOUNTABILITY_COPY.keepAccountableDescription}
          onPress={() => {
            onSelect('keep_accountable');
            onClose();
          }}
        />
        <View className="flex-row items-center gap-2 mt-2 px-1">
          <ShieldCheck size={14} color="#636366" />
          <Text className="text-caption text-text-tertiary flex-1">
            Buddies only see session title, schedule, and completion status.
          </Text>
        </View>
      </View>
    </BottomSheet>
  );
}

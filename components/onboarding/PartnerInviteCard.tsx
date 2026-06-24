import { View, Text } from 'react-native';
import { Button } from '@/components/ui/Button';

interface PartnerInviteCardProps {
  onInvite: () => void;
  onLater: () => void;
  choice?: 'invite' | 'later';
  title?: string;
  description?: string;
  inviteLabel?: string;
  laterLabel?: string;
}

export function PartnerInviteCard({
  onInvite,
  onLater,
  choice,
  title = 'Training with a partner?',
  description = 'Invite them now or add them later.',
  inviteLabel = 'Invite Partner',
  laterLabel = 'Add Later',
}: PartnerInviteCardProps) {
  return (
    <View className="bg-surface border border-border rounded-xl px-4 py-4 mb-4">
      <Text className="text-body text-text-primary font-semibold mb-1">{title}</Text>
      <Text className="text-caption text-text-secondary mb-4">{description}</Text>
      <View className="flex-row gap-2">
        <Button
          title={inviteLabel}
          size="sm"
          onPress={onInvite}
          className="flex-1"
          variant={choice === 'invite' ? 'primary' : 'outline'}
        />
        <Button
          title={laterLabel}
          size="sm"
          variant={choice === 'later' ? 'primary' : 'outline'}
          onPress={onLater}
          className="flex-1"
        />
      </View>
    </View>
  );
}

import { View, Text } from 'react-native';
import { Share } from 'react-native';
import * as Haptics from 'expo-haptics';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useState } from 'react';
import { getInviteLink } from '@/lib/utils';
import { useTeam } from '@/hooks/useTeamData';
import { useSubscription } from '@/hooks/useSubscription';

interface InviteCrewSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function InviteCrewSheet({ visible, onClose }: InviteCrewSheetProps) {
  const team = useTeam();
  const { memberLimit, memberCount } = useSubscription();
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  if (!team) return null;

  const inviteToken = team.id;
  const link = getInviteLink(inviteToken);
  const shareMessage = `Join ${team.name} on Veyrivo. We are training together and keeping each other accountable.\n\n${link}`;

  const shareLink = async () => {
    await Share.share({ message: shareMessage, url: link });
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const copyLink = async () => {
    await Share.share({ message: link });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendEmailInvite = async () => {
    if (!email.trim()) return;
    setEmailSent(true);
    setTimeout(() => setEmailSent(false), 2500);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Invite to Crew">
      <Text className="text-caption text-text-secondary mb-4">
        {memberCount}/{memberLimit} members
      </Text>
      <Button title="Share invite link" onPress={shareLink} className="mb-2" />
      <Button title={copied ? 'Link shared' : 'Copy link'} variant="outline" onPress={copyLink} className="mb-4" />
      <Input
        label="Email invite"
        placeholder="teammate@email.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Button
        title={emailSent ? 'Invite queued' : 'Send email invite'}
        variant="outline"
        onPress={sendEmailInvite}
        disabled={!email.trim()}
        className="mt-2"
      />
    </BottomSheet>
  );
}

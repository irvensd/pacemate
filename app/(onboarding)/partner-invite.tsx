import { useState } from 'react';
import { View, Text, Pressable, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { Link, Mail, Users } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function PartnerInviteScreen() {
  const router = useRouter();
  const [invited, setInvited] = useState(false);
  const inviteLink = 'https://veyrivo.app/join/pace-chasers-demo';

  const shareLink = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Share.share({
      message: `Join me on Veyrivo for race prep! ${inviteLink}`,
      url: inviteLink,
    });
    setInvited(true);
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Invite your partner"
        subtitle="Optional — add accountability anytime"
        showBack
      />
      <View className="px-4 flex-1">
        <Card variant="accent" className="mb-6">
          <Users size={24} color="#B8FF00" />
          <Text className="text-body-lg text-text-primary font-medium mt-3 leading-6">
            Your team works better when both people show up.
          </Text>
        </Card>

        <Pressable onPress={shareLink} className="mb-3">
          <Card className="flex-row items-center gap-4 py-4">
            <View className="w-11 h-11 rounded-lg bg-accent-dim items-center justify-center">
              <Link size={20} color="#B8FF00" />
            </View>
            <View className="flex-1">
              <Text className="text-body text-text-primary font-semibold">Invite by link</Text>
              <Text className="text-caption text-text-secondary">Share a join link with your partner</Text>
            </View>
          </Card>
        </Pressable>

        <Pressable onPress={shareLink} className="mb-3">
          <Card className="flex-row items-center gap-4 py-4">
            <View className="w-11 h-11 rounded-lg bg-secondary-dim items-center justify-center">
              <Mail size={20} color="#4DA3FF" />
            </View>
            <View className="flex-1">
              <Text className="text-body text-text-primary font-semibold">Invite by email</Text>
              <Text className="text-caption text-text-secondary">Send a direct invitation</Text>
            </View>
          </Card>
        </Pressable>

        {invited && (
          <Text className="text-caption text-accent text-center mb-4">Invite sent! Your partner can join anytime.</Text>
        )}

        <View className="flex-1" />
        <Button title="Continue" onPress={() => router.push('/(onboarding)/commitments')} className="mb-3" />
        <Button title="Skip for now" variant="ghost" onPress={() => router.push('/(onboarding)/commitments')} />
      </View>
    </View>
  );
}

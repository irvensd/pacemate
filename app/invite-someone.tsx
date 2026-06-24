import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function InviteSomeoneScreen() {
  const router = useRouter();
  const inviteRacePartnerFromSolo = useAuthStore((s) => s.inviteRacePartnerFromSolo);

  const invitePartner = async () => {
    const { inviteCode } = await inviteRacePartnerFromSolo();
    router.push({ pathname: '/invite-crew', params: { code: inviteCode } });
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Invite Someone" subtitle="Three ways to train with others" showBack />
      <Card className="mb-3 py-4">
        <Text className="text-title text-text-primary font-semibold mb-2">Race Partner</Text>
        <Text className="text-body text-text-secondary mb-4">
          For doubles or relay events — your partner shares race strategy and prep with you.
        </Text>
        <Button title="Invite a Race Partner" onPress={invitePartner} />
      </Card>
      <Card className="mb-3 py-4">
        <Text className="text-title text-text-primary font-semibold mb-2">Accountability Buddy</Text>
        <Text className="text-body text-text-secondary mb-4">
          One-on-one support for specific workouts — Train With Me or Keep Me Accountable.
        </Text>
        <Button
          title="Add Accountability Buddy"
          variant="outline"
          onPress={() => router.push('/accountability-inbox')}
        />
      </Card>
      <Card className="mb-3 py-4">
        <Text className="text-title text-text-primary font-semibold mb-2">Crew</Text>
        <Text className="text-body text-text-secondary mb-4">
          A training group with shared momentum, weekly planning, and activity feed.
        </Text>
        <Button title="Create a Crew" variant="outline" onPress={() => router.push('/create-crew-from-solo')} />
      </Card>
      <Button title="Join a Crew" variant="ghost" onPress={() => router.push('/join-crew')} />
    </ScreenContainer>
  );
}

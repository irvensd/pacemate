import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { PartnerInviteCard } from '@/components/onboarding/PartnerInviteCard';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import { useAuthStore } from '@/store/authStore';

export default function AccountabilitySetupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const data = useAuthStore((s) => s.onboardingSoloRace);
  const setOnboardingCrew = useAuthStore((s) => s.setOnboardingCrew);
  const setOnboardingTrainingMode = useAuthStore((s) => s.setOnboardingTrainingMode);

  const isDoubles = data.eventFormat === 'hybrid_doubles';
  const isRelay = data.eventFormat === 'hybrid_relay';
  const isRaceLocked = isDoubles || isRelay;

  const finish = () => router.replace('/(tabs)/home');

  const invitePartner = () => {
    router.push('/(onboarding)/partner-invite');
  };

  const createCrew = () => {
    setOnboardingTrainingMode('crew');
    setOnboardingCrew({ choice: 'create' });
    router.push('/(onboarding)/crew-choice');
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom + 12 }}>
      <ScreenHeader
        title="Want extra accountability?"
        subtitle="Optional — add people after your plan is in place."
        showBack
      />
      <View className="px-4 flex-1">
        {isDoubles && (
          <PartnerInviteCard
            title="Your race requires a partner."
            description="Invite your race partner now or add them later."
            inviteLabel="Invite Race Partner"
            laterLabel="Add Later"
            choice={data.partnerSetupChoice}
            onInvite={invitePartner}
            onLater={finish}
          />
        )}

        {isRelay && (
          <PartnerInviteCard
            title="Your race requires a relay team."
            description="Invite teammates now or set up your team later."
            inviteLabel="Invite Team"
            laterLabel="Add Later"
            choice={data.partnerSetupChoice}
            onInvite={invitePartner}
            onLater={finish}
          />
        )}

        {!isRaceLocked && (
          <>
            <SelectableCard
              title="Invite a Race Partner"
              description="For doubles or relay — share race strategy and prep."
              onPress={invitePartner}
            />
            <SelectableCard
              title="Add an Accountability Buddy"
              description="One-on-one workout invites — Train With Me or Keep Me Accountable."
              onPress={() => router.push('/accountability-inbox')}
            />
            <SelectableCard
              title="Create a Crew"
              description="Share plans, check-ins, and momentum with your people."
              onPress={createCrew}
            />
          </>
        )}

        {!isRaceLocked && isDoubles === false && isRelay === false && (
          <Button title="Not Now" variant="outline" onPress={finish} className="mt-2" />
        )}

        {isRaceLocked && (
          <Button title="Continue to Home" variant="outline" onPress={finish} className="mt-2" />
        )}
      </View>
    </View>
  );
}

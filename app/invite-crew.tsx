import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { InviteCrewSheet } from '@/components/crew/InviteCrewSheet';
import { Button } from '@/components/ui/Button';
import { useTeam } from '@/hooks/useTeamData';

export default function InviteCrewScreen() {
  const router = useRouter();
  const team = useTeam();
  const [open, setOpen] = useState(true);

  return (
    <ScreenContainer noSafeTop scroll={false}>
      <ScreenHeader title="Invite Friends" subtitle={team?.name ?? 'Your Crew'} showBack />
      <Button title="Open Invite Options" onPress={() => setOpen(true)} className="mx-4 mt-4" />
      <Button title="Go to Crew" variant="outline" onPress={() => router.replace('/(tabs)/team')} className="mx-4 mt-3" />
      <InviteCrewSheet
        visible={open}
        onClose={() => {
          setOpen(false);
          router.back();
        }}
      />
    </ScreenContainer>
  );
}

import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

/** Legacy route — unified into solo-race-setup flow. */
export default function RaceSetupScreen() {
  const setOnboardingSoloRace = useAuthStore((s) => s.setOnboardingSoloRace);

  useEffect(() => {
    setOnboardingSoloRace({ raceFormat: 'doubles', eventType: 'hybrid_doubles' });
  }, [setOnboardingSoloRace]);

  return <Redirect href="/(onboarding)/event-setup" />;
}

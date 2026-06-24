import { Redirect } from 'expo-router';

/** Legacy route — unified into event-setup flow. */
export default function SoloRaceSetupRedirect() {
  return <Redirect href="/(onboarding)/event-setup" />;
}

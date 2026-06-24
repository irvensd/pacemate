import { Redirect } from 'expo-router';

/** Training mode is now step 3 of event-setup. */
export default function TrainingModeRedirect() {
  return <Redirect href="/(onboarding)/event-setup" />;
}

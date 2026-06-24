import { Redirect } from 'expo-router';

/** Pre-generation review is step 6 of event-setup; post-generation is week-1-ready. */
export default function RaceSetupPreviewRedirect() {
  return <Redirect href="/(onboarding)/event-setup" />;
}

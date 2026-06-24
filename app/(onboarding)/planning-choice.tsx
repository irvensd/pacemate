import { Redirect } from 'expo-router';

/** Planning mode is now step 2 of event-setup. */
export default function PlanningChoiceRedirect() {
  return <Redirect href="/(onboarding)/event-setup" />;
}

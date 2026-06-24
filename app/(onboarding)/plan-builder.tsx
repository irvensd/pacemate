import { Redirect } from 'expo-router';

/** Generated setup is collected in event-setup — no duplicate questionnaire. */
export default function PlanBuilderRedirect() {
  return <Redirect href="/(onboarding)/event-setup" />;
}

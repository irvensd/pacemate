import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="profile" />
      <Stack.Screen name="training-goal" />
      <Stack.Screen name="entry-confirmation" />
      <Stack.Screen name="event-setup" />
      <Stack.Screen name="plan-import-paste" />
      <Stack.Screen name="plan-import-review" />
      <Stack.Screen name="plan-generating" />
      <Stack.Screen name="week-1-ready" />
      <Stack.Screen name="training-week" />
      <Stack.Screen name="accountability-setup" />
      <Stack.Screen name="training-mode" />
      <Stack.Screen name="solo-race-setup" />
      <Stack.Screen name="race-setup-preview" />
      <Stack.Screen name="planning-choice" />
      <Stack.Screen name="plan-builder" />
      <Stack.Screen name="crew-choice" />
      <Stack.Screen name="race-setup" />
      <Stack.Screen name="partner-invite" />
      <Stack.Screen name="commitments" />
    </Stack>
  );
}

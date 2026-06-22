import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="profile" />
      <Stack.Screen name="race-setup" />
      <Stack.Screen name="partner-invite" />
      <Stack.Screen name="commitments" />
    </Stack>
  );
}

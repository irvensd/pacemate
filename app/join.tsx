import { Redirect, useLocalSearchParams } from 'expo-router';

/** Deep link handler: veyrivo://join?token=... */
export default function JoinDeepLinkScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  if (token) {
    return <Redirect href={{ pathname: '/accept-invite', params: { token } }} />;
  }
  return <Redirect href="/join-crew" />;
}

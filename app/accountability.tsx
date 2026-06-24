import { Redirect, useLocalSearchParams } from 'expo-router';

/** Deep link handler: veyrivo://accountability?token=... */
export default function AccountabilityDeepLinkScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  if (token) {
    return <Redirect href={{ pathname: '/accept-accountability', params: { token } }} />;
  }
  return <Redirect href="/accountability-inbox" />;
}

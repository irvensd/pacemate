import { View, Text } from 'react-native';
import { Link, Stack } from 'expo-router';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View className="flex-1 bg-background items-center justify-center p-6">
        <Text className="text-title-lg text-text-primary font-bold mb-2">Page not found</Text>
        <Link href="/" className="text-body text-accent mt-4">
          Go to home
        </Link>
      </View>
    </>
  );
}

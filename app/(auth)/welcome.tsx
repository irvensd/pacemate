import { View, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <LinearGradient
        colors={['rgba(184,255,0,0.08)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 400 }}
      />
      <View
        className="flex-1 px-6 justify-between"
        style={{ paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }}
      >
        <View>
          <View className="w-16 h-16 rounded-2xl bg-accent items-center justify-center mb-8">
            <Text className="text-background text-title-lg font-bold">PM</Text>
          </View>
          <Text className="text-display-lg text-text-primary font-bold leading-tight mb-4">
            Train like{'\n'}a team.
          </Text>
          <Text className="text-body-lg text-text-secondary leading-7 max-w-[320px]">
            Stay aligned with your race partner, even when you train apart.
          </Text>
        </View>

        <View className="gap-3">
          <Button
            title="Start Your Race Prep"
            size="lg"
            onPress={() => router.push('/(auth)/sign-up')}
          />
          <Button
            title="I Already Have an Account"
            variant="outline"
            size="lg"
            onPress={() => router.push('/(auth)/sign-in')}
          />
          <Text className="text-caption text-text-tertiary text-center mt-2">
            Demo mode — no account required
          </Text>
        </View>
      </View>
    </View>
  );
}

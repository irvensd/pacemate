import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore, AuthError } from '@/store/authStore';

export default function SignInScreen() {
  const router = useRouter();
  const signIn = useAuthStore((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 1) return;
    setLoading(true);
    setError(null);
    try {
      await signIn(trimmedEmail, password);
      const complete = useAuthStore.getState().onboardingComplete;
      router.replace(complete ? '/(tabs)/home' : '/(onboarding)/profile');
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader showBack backFallback="/(auth)/welcome" className="pb-0" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingVertical: 24,
            paddingBottom: 32,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="px-4">
            <Text className="text-title-lg text-text-primary font-bold mb-1">Welcome back</Text>
            <Text className="text-body text-text-secondary mb-6">
              Sign in to your training command center
            </Text>

            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Password"
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {error ? <Text className="text-caption text-danger mb-3">{error}</Text> : null}
            <Button title="Sign In" onPress={handleSignIn} loading={loading} className="mt-2" />
            <Button
              title="Forgot password?"
              variant="ghost"
              onPress={() => router.push('/(auth)/forgot-password')}
              className="mt-2"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

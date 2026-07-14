import { useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Eye, EyeOff } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore, AuthError } from '@/store/authStore';
import { resolvePostAuthHref } from '@/lib/onboarding/postAuthRouting';

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function mapSignInError(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  if (
    /network|fetch|offline|failed to fetch|timeout|internet|connection/i.test(message)
  ) {
    return 'We couldn’t connect. Check your connection and try again.';
  }
  if (error instanceof AuthError || (error instanceof Error && error.name === 'AuthError')) {
    return 'Email or password is incorrect.';
  }
  return 'Email or password is incorrect.';
}

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const signIn = useAuthStore((s) => s.signIn);
  const passwordRef = useRef<TextInput>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSignIn = async () => {
    const trimmedEmail = email.trim();
    setEmailError(null);
    setPasswordError(null);
    setAuthError(null);

    let hasError = false;
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setEmailError('Enter a valid email address.');
      hasError = true;
    }
    if (password.length < 1) {
      setPasswordError('Enter your password.');
      hasError = true;
    }
    if (hasError) return;

    setLoading(true);
    try {
      await signIn(trimmedEmail, password);
      const state = useAuthStore.getState();
      router.replace(
        resolvePostAuthHref({
          accountOnboardingStatus: state.accountOnboardingStatus,
          trainingSetupStatus: state.trainingSetupStatus,
          onboardingComplete: state.onboardingComplete,
          hasProfileProgress: !!(
            state.onboardingProfile.firstName?.trim() || state.onboardingProfile.username?.trim()
          ),
        })
      );
    } catch (e) {
      setAuthError(mapSignInError(e));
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
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 px-6">
            <Text
              className="text-title-lg text-text-primary font-bold mb-1"
              maxFontSizeMultiplier={1.2}
            >
              Welcome back
            </Text>
            <Text
              className="text-body text-text-secondary mb-6"
              maxFontSizeMultiplier={1.25}
            >
              Sign in to continue your training.
            </Text>

            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (emailError) setEmailError(null);
                if (authError) setAuthError(null);
              }}
              error={emailError ?? undefined}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => passwordRef.current?.focus()}
              editable={!loading}
            />

            <Input
              ref={passwordRef}
              label="Password"
              placeholder="Your password"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (passwordError) setPasswordError(null);
                if (authError) setAuthError(null);
              }}
              error={passwordError ?? undefined}
              secureTextEntry={!passwordVisible}
              autoComplete="password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleSignIn}
              editable={!loading}
              containerClassName="mb-2"
              rightAccessory={
                <Pressable
                  onPress={() => setPasswordVisible((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
                  hitSlop={8}
                  className="w-11 h-11 items-center justify-center"
                >
                  {passwordVisible ? (
                    <EyeOff size={20} color="#A1A1A6" />
                  ) : (
                    <Eye size={20} color="#A1A1A6" />
                  )}
                </Pressable>
              }
            />

            <Pressable
              onPress={() => router.push('/(auth)/forgot-password')}
              accessibilityRole="link"
              accessibilityLabel="Forgot password"
              hitSlop={8}
              className="self-end mb-4 min-h-[44px] justify-center"
            >
              <Text className="text-body text-text-secondary">Forgot password?</Text>
            </Pressable>

            {authError ? (
              <Text
                className="text-caption text-danger mb-3"
                accessibilityLiveRegion="polite"
              >
                {authError}
              </Text>
            ) : null}

            <Button
              title="Sign In"
              size="lg"
              onPress={handleSignIn}
              loading={loading}
              disabled={loading}
              accessibilityLabel="Sign In"
            />

            <View className="flex-1 min-h-[24px]" />

            <View className="items-center pt-4">
              <Text className="text-body text-text-secondary text-center">
                New to Veyrivo?{' '}
                <Text
                  className="text-accent font-medium"
                  onPress={() => router.push('/(auth)/sign-up')}
                  accessibilityRole="link"
                  accessibilityLabel="Create an account"
                >
                  Create an account
                </Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

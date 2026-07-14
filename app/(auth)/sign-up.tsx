import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { SetupProgressBar } from '@/components/onboarding/SetupProgressBar';
import { useAuthStore } from '@/store/authStore';

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function SignUpScreen() {
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignUp = async () => {
    const trimmedEmail = email.trim();
    setError(null);

    if (!trimmedEmail) {
      setError('Enter your email address.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signUp(trimmedEmail, password);
      router.push('/(onboarding)/profile');
    } catch (e) {
      setError(
        e instanceof Error && e.name === 'AuthError'
          ? e.message
          : 'Could not create your account. Please try again.'
      );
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
          contentContainerStyle={{ flexGrow: 1, paddingTop: 16, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="px-6">
            <SetupProgressBar step={1} totalSteps={4} variant="account" />
            <Text className="text-title-lg text-text-primary font-bold mb-1">Create your account</Text>
            <Text className="text-body text-text-secondary mb-6">
              Save your training, progress, and accountability connections.
            </Text>

            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              editable={!loading}
            />
            <Input
              label="Password"
              placeholder="At least 6 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!passwordVisible}
              autoComplete="new-password"
              textContentType="newPassword"
              editable={!loading}
              rightAccessory={
                <Pressable
                  onPress={() => setPasswordVisible((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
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
            <Input
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!confirmVisible}
              autoComplete="new-password"
              textContentType="newPassword"
              editable={!loading}
              rightAccessory={
                <Pressable
                  onPress={() => setConfirmVisible((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel={confirmVisible ? 'Hide password' : 'Show password'}
                  className="w-11 h-11 items-center justify-center"
                >
                  {confirmVisible ? (
                    <EyeOff size={20} color="#A1A1A6" />
                  ) : (
                    <Eye size={20} color="#A1A1A6" />
                  )}
                </Pressable>
              }
            />

            {error ? <Text className="text-caption text-danger mb-3">{error}</Text> : null}

            <Button title="Continue" size="lg" onPress={handleSignUp} loading={loading} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

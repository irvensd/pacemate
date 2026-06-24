import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore, AuthError } from '@/store/authStore';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const resetPassword = useAuthStore((s) => s.resetPassword);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async () => {
    const trimmed = email.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      await resetPassword(trimmed);
      setSent(true);
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader showBack backFallback="/(auth)/sign-in" className="pb-0" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-title-lg text-text-primary font-bold mb-1">Reset password</Text>
          <Text className="text-body text-text-secondary mb-6">
            Enter your email and we&apos;ll send a reset link.
          </Text>
          {sent ? (
            <>
              <Text className="text-body text-text-primary mb-4">
                Check your email for a password reset link.
              </Text>
              <Button title="Back to Sign In" onPress={() => router.replace('/(auth)/sign-in')} />
            </>
          ) : (
            <>
              <Input
                label="Email"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {error ? <Text className="text-caption text-danger mb-3">{error}</Text> : null}
              <Button title="Send Reset Link" onPress={handleReset} loading={loading} className="mt-2" />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

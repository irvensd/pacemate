import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ChipSelect } from '@/components/ui/BottomSheet';
import { SetupProgressBar } from '@/components/onboarding/SetupProgressBar';
import { useAuthStore } from '@/store/authStore';
import type { ExperienceLevel } from '@/types';

const LEVELS: { label: string; value: ExperienceLevel }[] = [
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
  { label: 'Competitive', value: 'competitive' },
];

export default function OnboardingProfileScreen() {
  const router = useRouter();
  const accountEmail = useAuthStore((s) => s.accountEmail);
  const draft = useAuthStore((s) => s.onboardingProfile);
  const setOnboardingProfile = useAuthStore((s) => s.setOnboardingProfile);
  const persistAuthSession = useAuthStore((s) => s.persistAuthSession);
  const patchAccountOnboarding = useAuthStore((s) => s.patchAccountOnboarding);

  const [firstName, setFirstName] = useState(draft.firstName ?? '');
  const [username, setUsername] = useState(draft.username ?? '');
  const [avatarUri, setAvatarUri] = useState<string | null>(draft.avatarUri ?? null);
  const [level, setLevel] = useState<ExperienceLevel>(draft.experienceLevel ?? 'intermediate');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void patchAccountOnboarding({
      accountOnboardingStatus: 'account_created',
      accountOnboardingStep: 2,
    });
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setAvatarUri(result.assets[0].uri);
  };

  const handleContinue = async () => {
    setError(null);
    if (!firstName.trim()) {
      setError('Enter your first name.');
      return;
    }
    if (!username.trim()) {
      setError('Choose a username.');
      return;
    }

    setOnboardingProfile({
      firstName: firstName.trim(),
      lastName: draft.lastName ?? '',
      username: username.trim(),
      city: draft.city ?? '',
      avatarUri,
      experienceLevel: level,
    });
    await persistAuthSession();
    await patchAccountOnboarding({
      accountOnboardingStatus: 'profile_completed',
      accountOnboardingStep: 3,
    });
    router.push('/(onboarding)/training-goal');
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Tell us about you"
        subtitle="Set up the basics. You can change these anytime."
        showBack
        backFallback="/(auth)/sign-up"
      />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="px-6">
            <SetupProgressBar step={2} totalSteps={4} variant="account" />

            {accountEmail ? (
              <Text className="text-caption text-text-tertiary mb-5">{accountEmail}</Text>
            ) : null}

            <Pressable onPress={pickImage} className="self-center mb-6" accessibilityLabel="Add photo">
              <View className="w-24 h-24 rounded-full bg-surface border border-border items-center justify-center overflow-hidden">
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} className="w-full h-full" />
                ) : (
                  <Camera size={28} color="#636366" />
                )}
              </View>
              <Text className="text-caption text-accent text-center mt-2">Add photo (optional)</Text>
            </Pressable>

            <Input
              label="First Name"
              placeholder="Your first name"
              value={firstName}
              onChangeText={setFirstName}
              autoComplete="given-name"
              textContentType="givenName"
            />
            <Input
              label="Username"
              placeholder="Choose a username"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoComplete="username"
              textContentType="username"
            />

            <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
              Training Experience
            </Text>
            <ChipSelect
              options={LEVELS}
              selected={level}
              onSelect={(v) => setLevel(v as ExperienceLevel)}
            />

            {error ? <Text className="text-caption text-danger mt-4 mb-2">{error}</Text> : null}

            <Button title="Continue" size="lg" onPress={handleContinue} className="mt-8" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

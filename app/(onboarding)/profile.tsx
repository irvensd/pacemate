import { useState } from 'react';
import { View, Text, Pressable, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ChipSelect } from '@/components/ui/BottomSheet';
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
  const setOnboardingProfile = useAuthStore((s) => s.setOnboardingProfile);
  const persistAuthSession = useAuthStore((s) => s.persistAuthSession);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [city, setCity] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [level, setLevel] = useState<ExperienceLevel>('intermediate');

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
    const profile = {
      firstName: firstName || '',
      lastName: lastName || 'Martinez',
      username: username || 'irvens',
      city: city || 'Houston',
      avatarUri,
      experienceLevel: level,
    };
    setOnboardingProfile(profile);
    await persistAuthSession();
    router.push('/(onboarding)/event-setup');
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Create your profile"
        subtitle="Step 2 of 5 — Tell us about yourself"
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
          <View className="px-4">
            {accountEmail ? (
              <View className="mb-5 rounded-xl border border-border bg-surface px-4 py-3">
                <Text className="text-caption text-text-tertiary uppercase mb-1">Signed in as</Text>
                <Text className="text-body text-text-primary">{accountEmail}</Text>
              </View>
            ) : null}
            <Pressable onPress={pickImage} className="self-center mb-6">
              <View className="w-24 h-24 rounded-full bg-surface border border-border items-center justify-center overflow-hidden">
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} className="w-full h-full" />
                ) : (
                  <Camera size={28} color="#636366" />
                )}
              </View>
              <Text className="text-caption text-accent text-center mt-2">Add photo</Text>
            </Pressable>

            <Input label="First Name" placeholder="Your first name" value={firstName} onChangeText={setFirstName} />
            <Input label="Last Name" placeholder="Martinez" value={lastName} onChangeText={setLastName} />
            <Input label="Username" placeholder="irvens" value={username} onChangeText={setUsername} autoCapitalize="none" />
            <Input label="City" placeholder="Houston" value={city} onChangeText={setCity} />

            <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
              Training Experience
            </Text>
            <ChipSelect
              options={LEVELS}
              selected={level}
              onSelect={(v) => setLevel(v as ExperienceLevel)}
            />

            <Button title="Continue" onPress={handleContinue} className="mt-8" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

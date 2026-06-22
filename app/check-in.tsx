import { useState } from 'react';
import { View, Text, ScrollView, Image, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Check } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ChipSelect, SelectOption, BottomSheet } from '@/components/ui/BottomSheet';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser, useTeam } from '@/hooks/useTeamData';
import { WORKOUT_TYPE_LABELS, STATION_LABELS, type WorkoutType, type SkipReason, type StationName } from '@/types';
import { generateId } from '@/lib/utils';

const WORKOUT_TYPES = Object.entries(WORKOUT_TYPE_LABELS).map(([value, label]) => ({ label, value }));
const SKIP_REASONS = [
  { label: 'Sick', value: 'sick' },
  { label: 'Injury', value: 'injury' },
  { label: 'Work', value: 'work' },
  { label: 'Travel', value: 'travel' },
  { label: 'Low energy', value: 'low_energy' },
  { label: 'Other', value: 'other' },
];
const STATIONS = Object.entries(STATION_LABELS).map(([value, label]) => ({ label, value }));

type CheckInMode = 'complete' | 'skip' | 'reschedule';

export default function CheckInScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const team = useTeam();
  const updateDemoState = useAuthStore((s) => s.updateDemoState);

  const [mode, setMode] = useState<CheckInMode>('complete');
  const [workoutType, setWorkoutType] = useState<WorkoutType>('hybrid_conditioning');
  const [duration, setDuration] = useState('45');
  const [distance, setDistance] = useState('');
  const [effort, setEffort] = useState(7);
  const [notes, setNotes] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [stationFocus, setStationFocus] = useState<StationName | ''>('');
  const [skipReason, setSkipReason] = useState<SkipReason>('work');
  const [skipSheetOpen, setSkipSheetOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  };

  const submit = async () => {
    if (!user || !team) return;
    setLoading(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const workout = {
      id: generateId(),
      profile_id: user.id,
      team_id: team.id,
      workout_type: workoutType,
      title: WORKOUT_TYPE_LABELS[workoutType],
      completed_at: mode === 'complete' ? new Date().toISOString() : null,
      duration_minutes: mode === 'complete' ? parseInt(duration, 10) || null : null,
      distance_meters: distance ? parseInt(distance, 10) * 1000 : null,
      perceived_effort: mode === 'complete' ? effort : null,
      notes: notes || null,
      proof_image_url: photoUri,
      skipped: mode === 'skip',
      skip_reason: mode === 'skip' ? skipReason : null,
      station_focus: (stationFocus as StationName) || null,
      created_at: new Date().toISOString(),
    };

    await updateDemoState((state) => ({
      ...state,
      workouts: [workout, ...state.workouts],
      activityFeed: [
        {
          id: generateId(),
          team_id: team.id,
          profile_id: user.id,
          activity_type: mode === 'skip' ? 'workout_missed' as const : 'workout_completed' as const,
          metadata: {
            workout_type: workoutType,
            title: workout.title,
            reason: skipReason,
          },
          created_at: new Date().toISOString(),
        },
        ...state.activityFeed,
      ],
    }));

    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <Animated.View entering={FadeIn.duration(400)} className="flex-1 bg-background items-center justify-center px-8">
        <View className="w-20 h-20 rounded-full bg-accent-dim items-center justify-center mb-6">
          <Check size={40} color="#B8FF00" />
        </View>
        <Text className="text-display text-text-primary font-bold text-center mb-3">
          You showed up.
        </Text>
        <Text className="text-body-lg text-text-secondary text-center mb-8">
          Your partner can see it.
        </Text>
        <Button title="Back to Home" onPress={() => router.back()} size="lg" />
      </Animated.View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Check In" subtitle="Log today's training" showBack />

      <View className="px-4 pb-8">
        <View className="flex-row gap-2 mb-6">
          {(['complete', 'skip', 'reschedule'] as CheckInMode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              className={`flex-1 py-2.5 rounded-lg border items-center ${
                mode === m ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
              }`}
            >
              <Text className={`text-caption font-semibold capitalize ${mode === m ? 'text-accent' : 'text-text-secondary'}`}>
                {m === 'complete' ? 'Complete' : m === 'skip' ? 'Skip' : 'Reschedule'}
              </Text>
            </Pressable>
          ))}
        </View>

        {mode === 'skip' ? (
          <>
            <Text className="text-body text-text-secondary mb-4">
              No judgment — just helps your partner know what's going on.
            </Text>
            <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
              Reason
            </Text>
            {SKIP_REASONS.map((r) => (
              <SelectOption
                key={r.value}
                label={r.label}
                selected={skipReason === r.value}
                onPress={() => setSkipReason(r.value as SkipReason)}
              />
            ))}
          </>
        ) : mode === 'reschedule' ? (
          <Text className="text-body text-text-secondary mb-4">
            Rescheduled to tomorrow. Your partner will be notified.
          </Text>
        ) : (
          <>
            <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
              Workout Type
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <View className="flex-row gap-2">
                {WORKOUT_TYPES.map((t) => (
                  <Pressable
                    key={t.value}
                    onPress={() => setWorkoutType(t.value as WorkoutType)}
                    className={`px-4 py-2.5 rounded-lg border ${
                      workoutType === t.value ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                    }`}
                  >
                    <Text className={`text-caption ${workoutType === t.value ? 'text-accent font-semibold' : 'text-text-secondary'}`}>
                      {t.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <Input label="Duration (minutes)" value={duration} onChangeText={setDuration} keyboardType="number-pad" />
            <Input label="Distance (km, optional)" value={distance} onChangeText={setDistance} keyboardType="decimal-pad" />

            <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
              Perceived Effort: {effort}/10
            </Text>
            <View className="flex-row gap-2 mb-4">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setEffort(n)}
                  className={`flex-1 h-10 rounded-md items-center justify-center ${
                    effort >= n ? 'bg-accent' : 'bg-surface border border-border'
                  }`}
                >
                  <Text className={`text-caption font-bold ${effort >= n ? 'text-background' : 'text-text-tertiary'}`}>
                    {n}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
              Station Focus (optional)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <View className="flex-row gap-2">
                {STATIONS.map((s) => (
                  <Pressable
                    key={s.value}
                    onPress={() => setStationFocus(stationFocus === s.value ? '' : s.value as StationName)}
                    className={`px-3 py-2 rounded-lg border ${
                      stationFocus === s.value ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                    }`}
                  >
                    <Text className={`text-caption ${stationFocus === s.value ? 'text-accent' : 'text-text-secondary'}`}>
                      {s.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <Pressable onPress={pickPhoto} className="mb-4">
              <View className="bg-surface border border-border border-dashed rounded-xl h-32 items-center justify-center overflow-hidden">
                {photoUri ? (
                  <Image source={{ uri: photoUri }} className="w-full h-full" />
                ) : (
                  <>
                    <Camera size={28} color="#636366" />
                    <Text className="text-caption text-text-tertiary mt-2">Add proof photo</Text>
                  </>
                )}
              </View>
            </Pressable>

            <Input
              label="Notes"
              placeholder="How did it feel?"
              value={notes}
              onChangeText={setNotes}
              multiline
            />
          </>
        )}

        <Button
          title={mode === 'skip' ? 'Log Skip' : mode === 'reschedule' ? 'Confirm Reschedule' : 'Complete Check-In'}
          onPress={submit}
          loading={loading}
          className="mt-4"
        />
      </View>
    </ScrollView>
  );
}

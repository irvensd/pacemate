import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Check } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { SelectOption } from '@/components/ui/BottomSheet';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useSoloRaceCycle } from '@/hooks/useTrainingMode';
import { useSessionMutations } from '@/hooks/queries/useSupabaseQueries';
import { useQuery } from '@tanstack/react-query';
import { fetchSessionById } from '@/lib/supabase/repositories/sessionsRepository';
import { WORKOUT_TYPE_LABELS, STATION_LABELS, type WorkoutType, type SkipReason, type StationName } from '@/types';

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

type CheckInMode = 'complete' | 'skip';

export default function CheckInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    sessionId?: string;
    workoutType?: string;
    title?: string;
    duration?: string;
  }>();
  const user = useCurrentUser();
  const soloCycle = useSoloRaceCycle();
  const { completeSession, skipSession } = useSessionMutations();

  const sessionId = params.sessionId;
  const { data: plannedSession } = useQuery({
    queryKey: ['session', sessionId, user?.id],
    queryFn: () => fetchSessionById(sessionId!, user?.id),
    enabled: Boolean(sessionId && user?.id),
  });

  const [mode, setMode] = useState<CheckInMode>('complete');
  const [workoutType, setWorkoutType] = useState<WorkoutType>(
    (params.workoutType as WorkoutType) ?? plannedSession?.workout_type ?? 'hybrid_conditioning'
  );
  const [duration, setDuration] = useState(
    params.duration || plannedSession?.target_duration_minutes?.toString() || ''
  );
  const [distance, setDistance] = useState(
    plannedSession?.target_distance_meters ? String(plannedSession.target_distance_meters / 1000) : ''
  );
  const [effort, setEffort] = useState(7);
  const [notes, setNotes] = useState(plannedSession?.note ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [stationFocus, setStationFocus] = useState<StationName | ''>(plannedSession?.target_station ?? '');
  const [skipReason, setSkipReason] = useState<SkipReason>('work');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (plannedSession) {
      setWorkoutType(plannedSession.workout_type);
      setNotes(plannedSession.note ?? '');
    }
  }, [plannedSession?.id]);

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  };

  const submit = async () => {
    if (!user) return;
    setLoading(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      if (mode === 'skip' && sessionId) {
        await skipSession.mutateAsync({ sessionId, reason: skipReason });
      } else if (plannedSession && mode === 'complete') {
        await completeSession.mutateAsync({
          session: plannedSession,
          workout: {
            duration_minutes: duration ? parseInt(duration, 10) || null : null,
            distance_meters: distance ? Math.round(parseFloat(distance) * 1000) : null,
            perceived_effort: effort,
            notes: notes || null,
            proof_image_url: photoUri,
          },
        });
      }
      setSuccess(true);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <Animated.View entering={FadeIn.duration(400)} className="flex-1 items-center justify-center px-8">
          <View className="w-20 h-20 rounded-full bg-accent-dim items-center justify-center mb-6">
            <Check size={40} color="#B8FF00" />
          </View>
          <Text className="text-display text-text-primary font-bold text-center mb-3">
            {mode === 'skip' ? 'Logged.' : 'Session logged.'}
          </Text>
          <Text className="text-body-lg text-text-secondary text-center mb-8">
            {mode === 'skip'
              ? 'Session marked skipped — adjust your plan if needed.'
              : 'Logged and counted toward your race prep.'}
          </Text>
          <Button title="Back to Home" onPress={() => router.back()} size="lg" />
        </Animated.View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Check In"
        subtitle={plannedSession ? `From plan: ${plannedSession.title}` : "Log today's training"}
        showBack
      />
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <View className="px-4 pb-8">
          <View className="flex-row gap-2 mb-6">
            {(['complete', 'skip'] as CheckInMode[]).map((m) => (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                className={`flex-1 py-2.5 rounded-lg border items-center ${
                  mode === m ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                }`}
              >
                <Text className={`text-caption font-semibold capitalize ${mode === m ? 'text-accent' : 'text-text-secondary'}`}>
                  {m === 'complete' ? 'Complete' : 'Skip'}
                </Text>
              </Pressable>
            ))}
          </View>

          {mode === 'skip' ? (
            <>
              <Text className="text-body text-text-secondary mb-4">
                Life happens. A quick reason helps your Crew adjust — no shame in skipping.
              </Text>
              <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">Reason</Text>
              {SKIP_REASONS.map((r) => (
                <SelectOption
                  key={r.value}
                  label={r.label}
                  selected={skipReason === r.value}
                  onPress={() => setSkipReason(r.value as SkipReason)}
                />
              ))}
            </>
          ) : (
            <>
              <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">Workout Type</Text>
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

              <Input label="Duration (minutes, optional)" value={duration} onChangeText={setDuration} keyboardType="number-pad" placeholder="45" />
              <Input label="Distance (km, optional)" value={distance} onChangeText={setDistance} keyboardType="decimal-pad" />

              <Text className="text-caption text-text-secondary mb-3 font-medium uppercase tracking-wider">
                Perceived Effort: {effort}/10 (optional)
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
                      <Text className="text-caption text-text-tertiary mt-2">Add proof photo (optional)</Text>
                    </>
                  )}
                </View>
              </Pressable>

              <Input
                label="Notes (optional)"
                placeholder="How did it feel?"
                value={notes}
                onChangeText={setNotes}
                multiline
              />
            </>
          )}

          <Button
            title={mode === 'skip' ? 'Log Skip' : 'Save Check-In'}
            onPress={submit}
            loading={loading}
            className="mt-4"
          />
        </View>
      </ScrollView>
    </View>
  );
}

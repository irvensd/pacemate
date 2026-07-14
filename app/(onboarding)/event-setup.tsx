import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Input } from '@/components/ui/Input';
import { SetupStepLayout } from '@/components/onboarding/SetupStepLayout';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import { RaceDateCard } from '@/components/onboarding/RaceDateCard';
import { DurationPickerSheet } from '@/components/onboarding/DurationPickerSheet';
import { EventNamePreview } from '@/components/onboarding/EventNamePreview';
import { DivisionPicker } from '@/components/onboarding/DivisionPicker';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import {
  DEFAULT_ONBOARDING_EVENT,
  loadOnboardingProgress,
  saveOnboardingProgress,
} from '@/lib/onboarding/onboardingProgress';
import {
  categoryFromFormat,
  defaultFormatForCategory,
  getAvailablePlanSources,
  getEventCapabilities,
  isHybridFormat,
  planSourceToPlanningMode,
} from '@/lib/onboarding/eventCapabilities';
import {
  eventFormatToLegacyEventType,
  generateEventName,
  resolveEventName,
  trainingModeChoiceToLegacy,
} from '@/lib/onboarding/eventNames';
import { ONBOARDING_COPY, PLAN_SOURCE_COPY } from '@/lib/onboarding/planCopy';
import { formatTimePickerValue, parseTimeString } from '@/lib/onboarding/timeFormat';
import {
  getOnboardingTotalSteps,
  isGeneratedOnboarding,
  isImportedOnboarding,
  isManualOnboarding,
} from '@/lib/onboarding/onboardingFlow';
import type {
  EquipmentItem,
  EventCategory,
  EventFormat,
  MainGoal,
  OnboardingSoloRaceData,
  OnboardingTrainingModeChoice,
  PlanSource,
  PlanningMode,
  RunningFocusArea,
  SessionDurationPreference,
  StationName,
} from '@/types';
import { STATION_LABELS, DAY_LABELS } from '@/types';
import { cn } from '@/lib/utils';

const PLANNING_MODES: {
  value: PlanSource;
  title: string;
  description: string;
}[] = [
  {
    value: 'veyrivo_guided',
    title: PLAN_SOURCE_COPY.veyrivo_guided.title,
    description: PLAN_SOURCE_COPY.veyrivo_guided.description,
  },
  {
    value: 'imported',
    title: PLAN_SOURCE_COPY.imported.title,
    description: PLAN_SOURCE_COPY.imported.description,
  },
  {
    value: 'simple_manual',
    title: PLAN_SOURCE_COPY.simple_manual.title,
    description: PLAN_SOURCE_COPY.simple_manual.description,
  },
];

const CATEGORIES: {
  value: EventCategory;
  title: string;
  description: string;
  featured?: boolean;
}[] = [
  {
    value: 'hybrid_race',
    title: 'Hybrid Race',
    description: 'Running, stations, and race-day strategy.',
    featured: true,
  },
  {
    value: 'running_race',
    title: 'Running Race',
    description: 'Build endurance, pace, and confidence.',
  },
  {
    value: 'general_performance',
    title: 'General Performance',
    description: 'Train for strength, conditioning, or a custom goal.',
  },
];

const HYBRID_FORMATS: { value: EventFormat; title: string; description: string }[] = [
  { value: 'hybrid_singles', title: 'Singles', description: 'Race on your own.' },
  { value: 'hybrid_doubles', title: 'Doubles', description: 'Compete with one race partner.' },
  { value: 'hybrid_relay', title: 'Relay', description: 'Race as a team.' },
];

const RUNNING_DISTANCES: { value: EventFormat; title: string }[] = [
  { value: 'race_5k', title: '5K' },
  { value: 'race_10k', title: '10K' },
  { value: 'race_half_marathon', title: 'Half Marathon' },
  { value: 'race_marathon', title: 'Marathon' },
  { value: 'race_other', title: 'Other' },
];

const GENERAL_GOALS: { value: EventFormat; title: string }[] = [
  { value: 'hybrid_fitness', title: 'Hybrid Fitness' },
  { value: 'strength_conditioning', title: 'Strength + Conditioning' },
  { value: 'running_consistency', title: 'Running Consistency' },
  { value: 'build_endurance', title: 'Build Endurance' },
  { value: 'custom_goal', title: 'Custom Goal' },
];

const TRAINING_MODES: {
  value: OnboardingTrainingModeChoice;
  title: string;
  description: string;
}[] = [
  { value: 'solo', title: 'Solo', description: 'Your plan, your progress, your check-ins.' },
  {
    value: 'partner',
    title: 'With a Partner',
    description: 'Train alongside one person and stay accountable.',
  },
  {
    value: 'crew',
    title: 'With a Crew',
    description: 'Share plans, check-ins, and momentum with your people.',
  },
];

const OBJECTIVES: { title: string; value: MainGoal }[] = [
  { title: 'Finish Strong', value: 'finish_strong' },
  { title: 'Improve Performance', value: 'improve_performance' },
  { title: 'Beat a Previous Time', value: 'beat_previous_time' },
  { title: 'Competitive Goal', value: 'podium' },
  { title: 'Build Consistency', value: 'train_consistently' },
];

const STARTING_POINT_OPTIONS: {
  value: NonNullable<OnboardingSoloRaceData['startingPointMode']>;
  label: string;
}[] = [
  { value: 'know_estimate', label: 'I know my current estimate' },
  { value: 'previous_race', label: 'Use my previous result' },
  { value: 'baseline_sessions', label: 'Build it from baseline sessions' },
  { value: 'not_sure', label: "I'm not sure yet" },
];

const TRAINING_DAY_OPTIONS: { days: 3 | 4 | 5 | 6; hint: string }[] = [
  { days: 3, hint: 'Focused essentials' },
  { days: 4, hint: 'Balanced race prep' },
  { days: 5, hint: 'Higher training volume' },
  { days: 6, hint: 'Advanced workload' },
];

const SESSION_LENGTHS: SessionDurationPreference[] = ['30', '45', '60', '75', '90_plus'];

const HYBRID_STATIONS: StationName[] = [
  'running', 'ski_erg', 'sled_push', 'sled_pull', 'burpee_broad_jumps',
  'row', 'farmers_carry', 'sandbag_lunges', 'wall_balls',
];

const RUNNING_FOCUS: { value: RunningFocusArea; label: string }[] = [
  { value: 'endurance', label: 'Endurance' },
  { value: 'pace', label: 'Pace' },
  { value: 'hills', label: 'Hills' },
  { value: 'long_run', label: 'Long Run' },
  { value: 'recovery', label: 'Recovery' },
  { value: 'strength_support', label: 'Strength Support' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'new_to_hybrid' as const, label: 'New to hybrid racing' },
  { value: 'building_consistency' as const, label: 'Building consistency' },
  { value: 'experienced' as const, label: 'Experienced racer' },
  { value: 'competitive' as const, label: 'Competitive athlete' },
];

const BASELINE_CHOICES: {
  value: NonNullable<OnboardingSoloRaceData['baselineChoice']>;
  label: string;
}[] = [
  { value: 'add_now', label: 'Add benchmarks now' },
  { value: 'week1_sessions', label: 'Let Veyrivo add baseline sessions to Week 1' },
  { value: 'skip', label: 'Skip for now' },
];

const EQUIPMENT_PRESETS: Record<string, { label: string; items: EquipmentItem[] }> = {
  full_hybrid: {
    label: 'Full Hybrid Gym',
    items: ['hybrid_race_gym', 'outdoor_running', 'ski_erg', 'row_erg', 'sled_push', 'sled_pull', 'wall_ball_target'],
  },
  commercial: {
    label: 'Commercial Gym',
    items: ['commercial_gym', 'outdoor_running', 'row_erg', 'dumbbells', 'barbell'],
  },
  apartment: {
    label: 'Apartment Gym',
    items: ['apartment_gym', 'treadmill', 'dumbbells', 'kettlebells'],
  },
  home: { label: 'Home Setup', items: ['home_only', 'treadmill', 'kettlebells', 'medicine_ball'] },
  custom: { label: 'Custom Setup', items: [] },
};

function legacyRaceFormat(format?: EventFormat): OnboardingSoloRaceData['raceFormat'] {
  if (format === 'hybrid_singles') return 'solo';
  if (format === 'hybrid_doubles') return 'doubles';
  if (format === 'hybrid_relay') return 'relay';
  return undefined;
}

function syncFormatFields(format: EventFormat): Partial<OnboardingSoloRaceData> {
  const caps = getEventCapabilities(format);
  return {
    eventFormat: format,
    eventCategory: categoryFromFormat(format),
    eventType: eventFormatToLegacyEventType(format),
    raceFormat: legacyRaceFormat(format),
    racePartnerRequired: caps.racePartnerRequired,
    relayTeamRequired: caps.requiresRelayTeam,
  };
}

function mergeOnboardingPatch(
  prev: Partial<OnboardingSoloRaceData>,
  partial: Partial<OnboardingSoloRaceData>
): Partial<OnboardingSoloRaceData> {
  let next = { ...prev, ...partial };
  if (partial.eventFormat) {
    next = { ...next, ...syncFormatFields(partial.eventFormat) };
  }
  const format = next.eventFormat ?? 'hybrid_singles';
  if (!next.eventNameEdited && (partial.eventCity !== undefined || partial.eventFormat !== undefined)) {
    next.eventName = generateEventName(format, next.eventCity);
  }
  if (partial.eventCategory && !partial.eventFormat && !next.eventFormat) {
    const defaultFmt = defaultFormatForCategory(partial.eventCategory);
    next = { ...next, ...syncFormatFields(defaultFmt) };
    if (!next.eventNameEdited) {
      next.eventName = generateEventName(defaultFmt, next.eventCity);
    }
  }
  return next;
}

function applyStartingPointMode(mode: OnboardingSoloRaceData['startingPointMode']) {
  switch (mode) {
    case 'know_estimate':
      return { startingPointMode: mode, useBaselineForLevel: false, targetNotSure: false };
    case 'previous_race':
      return { startingPointMode: mode, useBaselineForLevel: false, targetNotSure: false };
    case 'baseline_sessions':
      return {
        startingPointMode: mode,
        useBaselineForLevel: true,
        targetNotSure: false,
        currentEstimatedTime: undefined,
      };
    case 'not_sure':
      return {
        startingPointMode: mode,
        useBaselineForLevel: true,
        targetNotSure: true,
        goalFinishTime: undefined,
        currentEstimatedTime: undefined,
        previousRaceTime: undefined,
      };
    default:
      return { startingPointMode: mode };
  }
}

function step2Title(category?: EventCategory): string {
  if (category === 'running_race') return 'Your running race';
  if (category === 'general_performance') return 'Your training goal';
  return 'Your hybrid race';
}

function step2Subtitle(category?: EventCategory): string {
  if (category === 'general_performance') return 'Define what you want Veyrivo to build around.';
  return 'Tell Veyrivo about your event.';
}

export default function EventSetupScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.userId);
  const stored = useAuthStore((s) => s.onboardingSoloRace);
  const trainingCategory = useAuthStore((s) => s.trainingCategory);
  const setOnboardingSoloRace = useAuthStore((s) => s.setOnboardingSoloRace);
  const setOnboardingTrainingMode = useAuthStore((s) => s.setOnboardingTrainingMode);
  const setOnboardingPlanningMode = useAuthStore((s) => s.setOnboardingPlanningMode);
  const setOnboardingCommitment = useAuthStore((s) => s.setOnboardingCommitment);
  const completeManualOnboarding = useAuthStore((s) => s.completeManualOnboarding);
  const saveRaceSetupAndExit = useAuthStore((s) => s.saveRaceSetupAndExit);
  const markTrainingSetupInProgress = useAuthStore((s) => s.markTrainingSetupInProgress);

  const initialCategory = stored.eventCategory ?? trainingCategory ?? undefined;
  const [step, setStep] = useState(stored.setupStep ?? 1);
  const [data, setData] = useState<Partial<OnboardingSoloRaceData>>({
    ...DEFAULT_ONBOARDING_EVENT,
    ...stored,
    ...(initialCategory
      ? {
          eventCategory: initialCategory,
          eventFormat: stored.eventFormat ?? defaultFormatForCategory(initialCategory),
          ...syncFormatFields(stored.eventFormat ?? defaultFormatForCategory(initialCategory)),
        }
      : {}),
  });
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    if (!userId) return;
    void markTrainingSetupInProgress(stored.setupStep ?? 1);
    loadOnboardingProgress(userId).then((saved) => {
      if (saved) {
        setStep(saved.step);
        const category =
          saved.data.eventCategory ?? stored.eventCategory ?? trainingCategory ?? undefined;
        const merged = {
          ...DEFAULT_ONBOARDING_EVENT,
          ...stored,
          ...saved.data,
          ...(category && !saved.data.eventCategory ? { eventCategory: category } : {}),
        };
        dataRef.current = merged;
        setData(merged);
        setOnboardingSoloRace(merged);
        void markTrainingSetupInProgress(saved.step);
        return;
      }
      if (Object.keys(stored).length > 0 || trainingCategory) {
        const category = stored.eventCategory ?? trainingCategory ?? undefined;
        const format = stored.eventFormat ?? (category ? defaultFormatForCategory(category) : undefined);
        const merged = {
          ...DEFAULT_ONBOARDING_EVENT,
          ...stored,
          ...(category ? { eventCategory: category } : {}),
          ...(format ? { eventFormat: format, ...syncFormatFields(format) } : {}),
        };
        dataRef.current = merged;
        setData(merged);
        setOnboardingSoloRace(merged);
        if (stored.setupStep) setStep(stored.setupStep);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const eventFormat = data.eventFormat;
  const caps = getEventCapabilities(eventFormat);
  const category = data.eventCategory;
  const planSource = data.planSource ?? (data.planningMode === 'generated' ? 'veyrivo_guided' : data.planningMode === 'manual' ? 'simple_manual' : undefined);
  const isManual = isManualOnboarding(data);
  const isGenerated = isGeneratedOnboarding(data);
  const isImported = isImportedOnboarding(data);
  const totalSteps = getOnboardingTotalSteps(data);
  const availableSources = getAvailablePlanSources(eventFormat);

  const displayName = useMemo(
    () =>
      resolveEventName(
        eventFormat ?? 'hybrid_singles',
        data.eventCity,
        data.eventNameEdited,
        data.eventName
      ),
    [eventFormat, data.eventCity, data.eventNameEdited, data.eventName]
  );

  const patch = useCallback(
    (partial: Partial<OnboardingSoloRaceData>) => {
      const next = mergeOnboardingPatch(dataRef.current, partial);
      dataRef.current = next;
      setData(next);
      setOnboardingSoloRace(next);
    },
    [setOnboardingSoloRace]
  );

  const persistStep = async (nextStep: number, partial?: Partial<OnboardingSoloRaceData>) => {
    if (!userId) return;
    const format = partial?.eventFormat ?? data.eventFormat ?? 'hybrid_singles';
    const merged = {
      ...data,
      ...(partial ?? {}),
      ...syncFormatFields(format),
      eventName: resolveEventName(
        format,
        partial?.eventCity ?? data.eventCity,
        partial?.eventNameEdited ?? data.eventNameEdited,
        partial?.eventName ?? data.eventName
      ),
      setupStep: nextStep,
    };
    if (merged.planSource) {
      setOnboardingPlanningMode(planSourceToPlanningMode(merged.planSource));
    } else if (merged.planningMode) {
      setOnboardingPlanningMode(merged.planningMode);
    }
    if (merged.trainingModeChoice) {
      setOnboardingTrainingMode(trainingModeChoiceToLegacy(merged.trainingModeChoice));
    }
    dataRef.current = merged;
    setData(merged);
    setOnboardingSoloRace(merged);
    await saveOnboardingProgress(userId, { step: nextStep, data: merged });
    setStep(nextStep);
    void markTrainingSetupInProgress(nextStep);
  };

  const goBack = () => {
    if (step > 1) {
      const prev = step - 1;
      setStep(prev);
      patch({ setupStep: prev });
      void markTrainingSetupInProgress(prev);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/home');
    }
  };

  const trainingCount = data.trainingDaysPerWeek ?? 4;
  const daysSelected = data.preferredTrainingDays?.length ?? 0;
  const showRestDay = daysSelected >= trainingCount;
  const showStationFocus = caps.stationFocus || eventFormat === 'hybrid_fitness';
  const showRunningFocus = caps.supportsRunningFocus;

  const toggleDay = (day: number) => {
    const current = data.preferredTrainingDays ?? [];
    const next = current.includes(day) ? current.filter((d) => d !== day) : [...current, day].sort();
    patch({ preferredTrainingDays: next });
  };

  const toggleStation = (station: StationName) => {
    const current = data.stationFocus ?? [];
    if (current.includes(station)) {
      patch({ stationFocus: current.filter((s) => s !== station) });
    } else if (current.length < 3) {
      patch({ stationFocus: [...current, station] });
    }
  };

  const toggleRunningFocus = (area: RunningFocusArea) => {
    const current = data.runningFocus ?? [];
    if (current.includes(area)) {
      patch({ runningFocus: current.filter((a) => a !== area) });
    } else if (current.length < 3) {
      patch({ runningFocus: [...current, area] });
    }
  };

  const validateSchedule = (): boolean => {
    const days = data.preferredTrainingDays ?? [];
    if (days.length < trainingCount) {
      setScheduleError(`Choose ${trainingCount} days.`);
      return false;
    }
    if (days.length > trainingCount) {
      setScheduleError(`You selected ${days.length} days but committed to ${trainingCount}.`);
      return false;
    }
    const rest = data.preferredRestDay;
    if (rest !== undefined && days.includes(rest)) {
      setScheduleError('Rest day cannot overlap a training day.');
      return false;
    }
    setScheduleError(null);
    return true;
  };

  const handleSaveLater = async () => {
    if (!userId) return;
    await saveOnboardingProgress(userId, {
      step,
      data: { ...data, setupStep: step, eventName: displayName },
    });
    setOnboardingSoloRace({ ...data, setupStep: step, eventName: displayName });
    await saveRaceSetupAndExit();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/(tabs)/home');
  };

  const finishSimpleManual = async () => {
    const final = {
      ...data,
      eventName: displayName,
      setupStep: step,
      planSource: 'simple_manual' as PlanSource,
      planningMode: 'manual' as PlanningMode,
    };
    setOnboardingSoloRace(final);
    setOnboardingPlanningMode('manual');
    setOnboardingCommitment({
      plannedDays: data.preferredTrainingDays?.length ? data.preferredTrainingDays : [1, 2, 4, 6],
      preferredTrainingTime: data.noReminder ? '06:30' : data.reminderTime ?? '06:30',
      weeklyMinimumSessions: data.trainingDaysPerWeek ?? 4,
    });
    if (userId) await saveOnboardingProgress(userId, { step, data: final });
    await completeManualOnboarding();
    router.replace('/(onboarding)/training-week');
  };

  const finishImportedRoute = async () => {
    const final = {
      ...data,
      eventName: displayName,
      setupStep: step,
      planSource: 'imported' as PlanSource,
      planningMode: 'manual' as PlanningMode,
    };
    setOnboardingSoloRace(final);
    setOnboardingPlanningMode('manual');
    if (userId) await saveOnboardingProgress(userId, { step, data: final });
    router.push('/(onboarding)/plan-import-paste');
  };

  const finishGeneratedReview = async () => {
    const final = {
      ...data,
      eventName: displayName,
      setupStep: step,
      planSource: 'veyrivo_guided' as PlanSource,
      planningMode: 'generated' as PlanningMode,
    };
    setOnboardingSoloRace(final);
    setOnboardingPlanningMode('generated');
    if (userId) await saveOnboardingProgress(userId, { step, data: final });
    router.push('/(onboarding)/plan-generating');
  };

  const layoutProps = {
    showSaveLater: isAuthenticated,
    onSaveLater: handleSaveLater,
    onBack: goBack,
    totalSteps,
  };

  if (step === 1) {
    const categoryLocked = Boolean(trainingCategory);
    return (
      <SetupStepLayout
        step={1}
        title={categoryLocked ? 'Confirm your exact goal' : 'What are you preparing for?'}
        subtitle={
          categoryLocked
            ? 'Refine the goal Veyrivo should build around.'
            : 'Choose the goal Veyrivo should build around.'
        }
        onContinue={() => {
          const fmt = defaultFormatForCategory(data.eventCategory!);
          persistStep(2, {
            eventCategory: data.eventCategory,
            ...syncFormatFields(fmt),
            eventName: generateEventName(fmt, data.eventCity),
          });
        }}
        continueDisabled={!data.eventCategory}
        {...layoutProps}
      >
        {CATEGORIES.map((opt) => (
          <SelectableCard
            key={opt.value}
            title={opt.title}
            description={opt.description}
            selected={data.eventCategory === opt.value}
            featured={opt.featured}
            onPress={() =>
              patch({
                eventCategory: opt.value,
                eventFormat: defaultFormatForCategory(opt.value),
                ...syncFormatFields(defaultFormatForCategory(opt.value)),
                eventName: generateEventName(defaultFormatForCategory(opt.value), data.eventCity),
                eventNameEdited: false,
              })
            }
          />
        ))}
      </SetupStepLayout>
    );
  }

  if (step === 2) {
    const isHybrid = category === 'hybrid_race';
    const isRunning = category === 'running_race';
    const isGeneral = category === 'general_performance';

    return (
      <SetupStepLayout
        step={2}
        title={step2Title(category)}
        subtitle={step2Subtitle(category)}
        onContinue={() => persistStep(3, { eventName: displayName })}
        continueDisabled={!eventFormat}
        {...layoutProps}
      >
        {isHybrid && (
          <>
            <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
              Race Format
            </Text>
            {HYBRID_FORMATS.map((opt) => (
              <SelectableCard
                key={opt.value}
                title={opt.title}
                description={opt.description}
                selected={eventFormat === opt.value}
                onPress={() =>
                  patch({
                    eventFormat: opt.value,
                    eventNameEdited: false,
                    eventName: generateEventName(opt.value, data.eventCity),
                  })
                }
              />
            ))}
          </>
        )}

        {isRunning && (
          <>
            <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
              Distance
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {RUNNING_DISTANCES.map((opt) => (
                <Pressable
                  key={opt.value}
                  onPress={() =>
                    patch({
                      eventFormat: opt.value,
                      eventNameEdited: false,
                      eventName: generateEventName(opt.value, data.eventCity),
                    })
                  }
                  className={cn(
                    'w-[48%] rounded-xl border px-3 py-4 items-center',
                    eventFormat === opt.value ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                  )}
                >
                  <Text
                    className={cn(
                      'text-body font-semibold',
                      eventFormat === opt.value ? 'text-accent' : 'text-text-primary'
                    )}
                  >
                    {opt.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {isGeneral && (
          <>
            <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
              Goal Type
            </Text>
            {GENERAL_GOALS.map((opt) => (
              <SelectableCard
                key={opt.value}
                title={opt.title}
                selected={eventFormat === opt.value}
                onPress={() =>
                  patch({
                    eventFormat: opt.value,
                    eventNameEdited: false,
                    eventName: generateEventName(opt.value),
                  })
                }
              />
            ))}
          </>
        )}
      </SetupStepLayout>
    );
  }

  if (step === 3) {
    const filteredSources = PLANNING_MODES.filter((opt) => availableSources.includes(opt.value));

    const handlePlanSourceContinue = () => {
      const source = planSource ?? data.planSource;
      if (source === 'imported') {
        void finishImportedRoute();
        return;
      }
      if (source === 'simple_manual') {
        void finishSimpleManual();
        return;
      }
      if (source === 'veyrivo_guided') {
        if (!caps.guidedPlansAvailable) {
          void finishImportedRoute();
          return;
        }
        void persistStep(4, { planSource: 'veyrivo_guided', planningMode: 'generated' });
      }
    };

    return (
      <SetupStepLayout
        step={3}
        title={ONBOARDING_COPY.planSourceTitle}
        subtitle="Choose how you want to build your training week."
        onContinue={handlePlanSourceContinue}
        continueDisabled={!planSource}
        {...layoutProps}
      >
        {filteredSources.map((opt) => (
          <SelectableCard
            key={opt.value}
            title={opt.title}
            description={opt.description}
            selected={planSource === opt.value}
            featured={opt.value === 'veyrivo_guided'}
            onPress={() => {
              const mode = planSourceToPlanningMode(opt.value);
              patch({ planSource: opt.value, planningMode: mode });
              setOnboardingPlanningMode(mode);
            }}
          />
        ))}
      </SetupStepLayout>
    );
  }

  if (step === 4 && isGenerated) {
    const mode = data.startingPointMode ?? 'baseline_sessions';
    const showEstimatePicker = mode === 'know_estimate';
    const showPreviousPicker = mode === 'previous_race';
    const isRaceEvent = category === 'hybrid_race' || category === 'running_race';
    const showGoalTime = caps.supportsGoalTime && isRaceEvent;

    return (
      <SetupStepLayout
        step={4}
        title="What are you chasing?"
        subtitle="Your goal helps Veyrivo shape the right plan."
        onContinue={() => persistStep(5)}
        continueDisabled={!data.mainObjective || (!data.eventDate && !data.noEventDate)}
        {...layoutProps}
      >
        <RaceDateCard
          dateKey={data.eventDate}
          noDate={!!data.noEventDate}
          onSelectDate={(d) => patch({ eventDate: d, noEventDate: false })}
          onClear={() => patch({ eventDate: undefined, noEventDate: false })}
          onNoDateYet={() => patch({ noEventDate: true, eventDate: undefined })}
        />

        {caps.supportsEventCity && (
          <Input
            label="Race city"
            placeholder="e.g. Miami"
            value={data.eventCity ?? ''}
            onChangeText={(v) => patch({ eventCity: v })}
          />
        )}

        <EventNamePreview
          name={displayName}
          edited={!!data.eventNameEdited}
          onNameChange={(v) => patch({ eventName: v, eventNameEdited: true })}
          onToggleEdit={(editing) => patch({ eventNameEdited: editing })}
        />

        {caps.competitionDivision && isHybridFormat(eventFormat) && (
          <DivisionPicker
            value={data.competitionDivision}
            onChange={(v) => patch({ competitionDivision: v })}
          />
        )}

        <Text className="text-caption text-text-secondary mb-2 mt-4 font-medium uppercase tracking-wider">
          Main goal
        </Text>
        {OBJECTIVES.map((obj) => (
          <SelectableCard
            key={obj.value}
            title={obj.title}
            selected={data.mainObjective === obj.value}
            onPress={() => patch({ mainObjective: obj.value })}
          />
        ))}

        {data.mainObjective && (
          <View className="mt-4">
            {showGoalTime && !data.targetNotSure && (
              <DurationPickerSheet
                label="Goal finish time"
                helper="A target guides your plan. It does not guarantee a race result."
                value={data.goalFinishTime}
                onChange={(v) => patch({ goalFinishTime: v })}
                allowNotSure
                onNotSure={() => patch({ targetNotSure: true, goalFinishTime: undefined })}
              />
            )}
            {showGoalTime && data.targetNotSure && (
              <Pressable onPress={() => patch({ targetNotSure: false })} className="mb-4">
                <Text className="text-caption text-accent font-semibold">Add a target time</Text>
              </Pressable>
            )}

            {category !== 'general_performance' && (
              <>
                <Text className="text-caption text-text-secondary mb-2 mt-2 font-medium uppercase tracking-wider">
                  How should Veyrivo set your starting point?
                </Text>
                {STARTING_POINT_OPTIONS.map((opt) => (
                  <SelectableCard
                    key={opt.value}
                    title={opt.label}
                    selected={mode === opt.value}
                    onPress={() => patch(applyStartingPointMode(opt.value))}
                    compact
                  />
                ))}

                {showEstimatePicker && (
                  <DurationPickerSheet
                    label="Current estimate"
                    value={data.currentEstimatedTime}
                    onChange={(v) => patch({ currentEstimatedTime: v })}
                  />
                )}
                {showPreviousPicker && (
                  <DurationPickerSheet
                    label="Previous race finish time"
                    value={data.previousRaceTime}
                    onChange={(v) => patch({ previousRaceTime: v, currentEstimatedTime: v })}
                  />
                )}
              </>
            )}

            {category === 'general_performance' && (
              <Text className="text-caption text-text-tertiary mt-2">
                Veyrivo will focus on weekly consistency and your chosen performance goal.
              </Text>
            )}

            <Text className="text-caption text-text-secondary mb-2 mt-4 font-medium uppercase tracking-wider">
              Baseline preference
            </Text>
            {BASELINE_CHOICES.map((opt) => (
              <SelectableCard
                key={opt.value}
                title={opt.label}
                selected={data.baselineChoice === opt.value}
                onPress={() =>
                  patch({
                    baselineChoice: opt.value,
                    useBaselineForLevel: opt.value !== 'skip',
                    fitnessUnknown: opt.value === 'skip',
                  })
                }
                compact
              />
            ))}
            {data.baselineChoice === 'add_now' && (
              <View className="mt-2">
                <Input
                  label="Recent 5K time (optional)"
                  placeholder="mm:ss"
                  value={data.baselineRun5k ?? ''}
                  onChangeText={(v) => patch({ baselineRun5k: v })}
                />
                <Input
                  label="Recent 1K time (optional)"
                  placeholder="mm:ss"
                  value={data.baselineRun1k ?? ''}
                  onChangeText={(v) => patch({ baselineRun1k: v })}
                />
              </View>
            )}
          </View>
        )}
      </SetupStepLayout>
    );
  }

  if (step === 6 && isGenerated) {
    return (
      <SetupStepLayout
        step={6}
        title="Review your setup"
        subtitle="Confirm your details before Veyrivo builds Week 1."
        continueLabel={ONBOARDING_COPY.guidedContinue}
        onContinue={finishGeneratedReview}
        {...layoutProps}
      >
        <Card className="mb-3 py-4">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Event</Text>
          <Text className="text-body text-text-primary font-semibold">{displayName}</Text>
        </Card>
        <Card className="mb-3 py-3">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Goal</Text>
          <Text className="text-body text-text-primary font-semibold">
            {OBJECTIVES.find((o) => o.value === data.mainObjective)?.title ?? 'Improve Performance'}
          </Text>
        </Card>
        <Card className="mb-3 py-3">
          <Text className="text-caption text-text-secondary">
            {data.trainingDaysPerWeek} days/week · {data.sessionDurationPreference ?? '60'} min sessions
          </Text>
          <Text className="text-caption text-text-secondary mt-1">
            Equipment: {data.equipmentPreset?.replace(/_/g, ' ') ?? 'Full hybrid gym'}
          </Text>
        </Card>
      </SetupStepLayout>
    );
  }

  if (step === 5 && isGenerated) {
    return (
      <SetupStepLayout
        step={5}
        title="Your real schedule"
        subtitle="A plan only works if it fits your week."
        onContinue={() => {
          if (validateSchedule()) persistStep(6);
        }}
        {...layoutProps}
      >
      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Training Days Per Week
      </Text>
      {TRAINING_DAY_OPTIONS.map(({ days, hint }) => (
        <SelectableCard
          key={days}
          title={`${days} Days`}
          description={hint}
          selected={data.trainingDaysPerWeek === days}
          onPress={() => patch({ trainingDaysPerWeek: days, preferredTrainingDays: [] })}
        />
      ))}

      <Text className="text-caption text-text-secondary mb-2 mt-4 font-medium uppercase tracking-wider">
        Preferred Training Days — Choose {trainingCount} days
      </Text>
      <View className="flex-row justify-between mb-4">
        {DAY_LABELS.map((label, i) => (
          <Pressable
            key={label}
            onPress={() => toggleDay(i)}
            className={cn(
              'w-10 h-10 rounded-full items-center justify-center border',
              data.preferredTrainingDays?.includes(i) ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
            )}
          >
            <Text
              className={cn(
                'text-caption font-semibold',
                data.preferredTrainingDays?.includes(i) ? 'text-accent' : 'text-text-tertiary'
              )}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {showRestDay && (
        <>
          <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
            Preferred Rest Day
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {DAY_LABELS.map((label, i) => (
              <Pressable
                key={`rest-${label}`}
                onPress={() => patch({ preferredRestDay: i })}
                className={cn(
                  'px-3 py-2 rounded-lg border',
                  data.preferredRestDay === i ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                )}
              >
                <Text
                  className={cn(
                    'text-caption',
                    data.preferredRestDay === i ? 'text-accent font-semibold' : 'text-text-secondary'
                  )}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {scheduleError && <Text className="text-caption text-danger mb-3">{scheduleError}</Text>}

      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Typical Session Length
      </Text>
      <View className="flex-row flex-wrap gap-2 mb-4">
        {SESSION_LENGTHS.map((len) => (
          <Pressable
            key={len}
            onPress={() => patch({ sessionDurationPreference: len })}
            className={cn(
              'px-4 py-2.5 rounded-lg border',
              data.sessionDurationPreference === len ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
            )}
          >
            <Text
              className={cn(
                'text-caption font-medium',
                data.sessionDurationPreference === len ? 'text-accent' : 'text-text-secondary'
              )}
            >
              {len === '90_plus' ? '90+ min' : `${len} min`}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Workout Reminder
      </Text>
      <Pressable
        onPress={() => {
          if (data.noReminder) patch({ noReminder: false });
          setShowReminderPicker(true);
        }}
        className="bg-surface border border-border rounded-lg px-4 py-3.5 mb-1"
      >
        <Text className="text-body text-text-primary">
          {data.noReminder !== false && !data.reminderTime ? 'No reminder' : data.reminderTime ?? 'Set time'}
        </Text>
      </Pressable>
      <Pressable onPress={() => patch({ noReminder: true, reminderTime: undefined })} className="mb-4">
        <Text className="text-caption text-text-tertiary">No reminder</Text>
      </Pressable>
      {showReminderPicker && (
        <>
          <DateTimePicker
            value={parseTimeString(data.reminderTime)}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_, selected) => {
              if (Platform.OS === 'android') setShowReminderPicker(false);
              if (selected) patch({ reminderTime: formatTimePickerValue(selected), noReminder: false });
            }}
          />
          {Platform.OS === 'ios' && (
            <Pressable onPress={() => setShowReminderPicker(false)} className="mb-4">
              <Text className="text-caption text-accent font-semibold text-center">Done</Text>
            </Pressable>
          )}
        </>
      )}

      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Training Experience
      </Text>
      {EXPERIENCE_OPTIONS.map((opt) => (
        <SelectableCard
          key={opt.value}
          title={opt.label}
          selected={data.trainingExperience === opt.value}
          onPress={() => patch({ trainingExperience: opt.value })}
          compact
        />
      ))}

      {showStationFocus && (
        <>
          <Text className="text-caption text-text-secondary mb-2 mt-4 font-medium uppercase tracking-wider">
            Station Focus
          </Text>
          <Text className="text-caption text-text-tertiary mb-3">Choose up to three.</Text>
          <View className="flex-row flex-wrap gap-2 mb-2">
            {HYBRID_STATIONS.map((st) => (
              <Pressable
                key={st}
                onPress={() => toggleStation(st)}
                className={cn(
                  'px-3 py-2 rounded-full border',
                  data.stationFocus?.includes(st) ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                )}
              >
                <Text
                  className={cn(
                    'text-caption',
                    data.stationFocus?.includes(st) ? 'text-accent font-semibold' : 'text-text-secondary'
                  )}
                >
                  {STATION_LABELS[st]}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text className="text-caption text-text-tertiary mb-4">{(data.stationFocus?.length ?? 0)}/3 selected</Text>
        </>
      )}

      {showRunningFocus && (
        <>
          <Text className="text-caption text-text-secondary mb-2 mt-2 font-medium uppercase tracking-wider">
            Focus Areas
          </Text>
          <Text className="text-caption text-text-tertiary mb-3">Choose up to three.</Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {RUNNING_FOCUS.map((area) => (
              <Pressable
                key={area.value}
                onPress={() => toggleRunningFocus(area.value)}
                className={cn(
                  'px-3 py-2 rounded-full border',
                  data.runningFocus?.includes(area.value) ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
                )}
              >
                <Text
                  className={cn(
                    'text-caption',
                    data.runningFocus?.includes(area.value) ? 'text-accent font-semibold' : 'text-text-secondary'
                  )}
                >
                  {area.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
        Equipment Access
      </Text>
      {Object.entries(EQUIPMENT_PRESETS).map(([key, preset]) => (
        <SelectableCard
          key={key}
          title={preset.label}
          selected={data.equipmentPreset === key}
          onPress={() => patch({ equipmentPreset: key, equipment: preset.items })}
          compact
        />
      ))}
      </SetupStepLayout>
    );
  }

  return null;
}

import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { BottomSheet, SelectOption } from '@/components/ui/BottomSheet';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import {
  DISTANCE_WORKOUT_TYPES,
  getAddToPlanLabel,
  getDefaultWorkoutTitle,
  formatFullDayLabel,
  MORE_WORKOUT_TYPES,
  PRIMARY_WORKOUT_TYPES,
  getWorkoutTypeLabel,
} from '@/lib/planner/helpers';
import {
  WORKOUT_TYPE_LABELS,
  type SessionVisibility,
  type SkipReason,
  type WorkoutType,
} from '@/types';
import { cn } from '@/lib/utils';

const SKIP_REASONS = [
  { label: 'Sick', value: 'sick' },
  { label: 'Injury', value: 'injury' },
  { label: 'Work', value: 'work' },
  { label: 'Travel', value: 'travel' },
  { label: 'Low energy', value: 'low_energy' },
  { label: 'Other', value: 'other' },
];

export interface WorkoutFormData {
  title: string;
  workout_type: WorkoutType;
  scheduled_date: string;
  scheduled_time: string;
  target_duration_minutes: string;
  target_distance_km: string;
  note: string;
  visibility: SessionVisibility;
}

interface WorkoutSheetProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: WorkoutFormData) => void;
  initial?: Partial<WorkoutFormData>;
  scheduledDate: string;
  onScheduledDateChange?: (dateKey: string) => void;
  weekDays?: { label: string; dateKey: string }[];
  mode?: 'add' | 'edit';
  isSolo?: boolean;
  preselectedType?: WorkoutType;
}

function TypeChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        'px-3.5 py-2.5 rounded-lg border',
        selected ? 'bg-accent-dim border-accent/40' : 'bg-surface border-border'
      )}
    >
      <Text
        className={cn(
          'text-caption',
          selected ? 'text-accent font-semibold' : 'text-text-secondary'
        )}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function WorkoutSheet({
  visible,
  onClose,
  onSave,
  initial,
  scheduledDate,
  onScheduledDateChange,
  weekDays = [],
  mode = 'add',
  isSolo = false,
  preselectedType,
}: WorkoutSheetProps) {
  const [workoutType, setWorkoutType] = useState<WorkoutType>('run');
  const [showMoreTypes, setShowMoreTypes] = useState(false);
  const [showCustomTitle, setShowCustomTitle] = useState(false);
  const [title, setTitle] = useState('');
  const [hasSetTime, setHasSetTime] = useState(false);
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [note, setNote] = useState('');
  const [visibility, setVisibility] = useState<SessionVisibility>('crew');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const isEdit = mode === 'edit';
  const showDistance = DISTANCE_WORKOUT_TYPES.includes(workoutType);
  const autoTitle = getDefaultWorkoutTitle(workoutType);

  useEffect(() => {
    if (!visible) return;

    const type = (initial?.workout_type as WorkoutType) ?? preselectedType ?? 'run';
    setWorkoutType(type);
    setShowMoreTypes(MORE_WORKOUT_TYPES.includes(type));
    setTitle(initial?.title ?? '');
    setShowCustomTitle(!!initial?.title && initial.title !== getDefaultWorkoutTitle(type));
    setTime(initial?.scheduled_time ?? '');
    setHasSetTime(!!initial?.scheduled_time);
    setDuration(initial?.target_duration_minutes ?? '');
    setDistance(initial?.target_distance_km ?? '');
    setNote(initial?.note ?? '');
    setShowDetails(!!initial?.note);
    setVisibility(initial?.visibility ?? 'crew');
    setShowDatePicker(false);
  }, [visible, initial, preselectedType]);

  const handleSave = () => {
    const resolvedTitle = showCustomTitle && title.trim() ? title.trim() : autoTitle;
    onSave({
      title: resolvedTitle,
      workout_type: workoutType,
      scheduled_date: scheduledDate,
      scheduled_time: hasSetTime ? time : '',
      target_duration_minutes: duration,
      target_distance_km: showDistance ? distance : '',
      note,
      visibility: isSolo ? 'private' : visibility,
    });
  };

  const saveLabel = isEdit ? 'Save Changes' : getAddToPlanLabel(scheduledDate);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={isEdit ? 'Edit Workout' : 'Add Workout'}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {!isEdit && (
          <View className="mb-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-caption text-text-secondary">{formatFullDayLabel(scheduledDate)}</Text>
              {weekDays.length > 0 && onScheduledDateChange && (
                <Pressable onPress={() => setShowDatePicker((v) => !v)} hitSlop={8}>
                  <Text className="text-caption text-accent font-semibold">
                    {showDatePicker ? 'Done' : 'Change'}
                  </Text>
                </Pressable>
              )}
            </View>
            {showDatePicker && weekDays.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
                <View className="flex-row gap-2">
                  {weekDays.map((d) => (
                    <Pressable
                      key={d.dateKey}
                      onPress={() => {
                        onScheduledDateChange?.(d.dateKey);
                        setShowDatePicker(false);
                      }}
                      className={cn(
                        'px-3 py-2 rounded-lg border',
                        scheduledDate === d.dateKey
                          ? 'bg-accent-dim border-accent/40'
                          : 'bg-surface border-border'
                      )}
                    >
                      <Text
                        className={cn(
                          'text-caption',
                          scheduledDate === d.dateKey ? 'text-accent font-semibold' : 'text-text-secondary'
                        )}
                      >
                        {d.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            )}
          </View>
        )}

        <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
          Workout Type
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
          <View className="flex-row gap-2">
            {PRIMARY_WORKOUT_TYPES.map((type) => (
              <TypeChip
                key={type}
                label={getWorkoutTypeLabel(type)}
                selected={workoutType === type}
                onPress={() => {
                  setWorkoutType(type);
                  setShowMoreTypes(false);
                }}
              />
            ))}
            <TypeChip
              label="More"
              selected={showMoreTypes || MORE_WORKOUT_TYPES.includes(workoutType)}
              onPress={() => setShowMoreTypes((v) => !v)}
            />
          </View>
        </ScrollView>

        {showMoreTypes && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <View className="flex-row gap-2">
              {MORE_WORKOUT_TYPES.map((type) => (
                <TypeChip
                  key={type}
                  label={WORKOUT_TYPE_LABELS[type]}
                  selected={workoutType === type}
                  onPress={() => setWorkoutType(type)}
                />
              ))}
            </View>
          </ScrollView>
        )}

        {!showMoreTypes && <View className="mb-4" />}

        {!showCustomTitle ? (
          <View className="mb-4">
            <Text className="text-caption text-text-tertiary mb-1">Title</Text>
            <Text className="text-body text-text-primary mb-1">{autoTitle}</Text>
            <Pressable onPress={() => setShowCustomTitle(true)} hitSlop={8}>
              <Text className="text-caption text-accent">Add custom title</Text>
            </Pressable>
          </View>
        ) : (
          <Input
            label="Title"
            placeholder={autoTitle}
            value={title}
            onChangeText={setTitle}
          />
        )}

        <View className="mb-4">
          <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
            Start Time
          </Text>
          {!hasSetTime ? (
            <View className="flex-row items-center gap-3">
              <Text className="text-body text-text-primary">Any time</Text>
              <Pressable onPress={() => setHasSetTime(true)} hitSlop={8}>
                <Text className="text-caption text-accent font-semibold">Set a time</Text>
              </Pressable>
            </View>
          ) : (
            <View>
              <Input
                placeholder="06:30"
                value={time}
                onChangeText={setTime}
                containerClassName="mb-2"
              />
              <Pressable onPress={() => { setHasSetTime(false); setTime(''); }} hitSlop={8}>
                <Text className="text-caption text-text-tertiary">Use any time instead</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View className="mb-4">
          <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
            Target duration
          </Text>
          <View className="flex-row items-center gap-2">
            <View className="flex-1">
              <Input
                placeholder="45"
                value={duration}
                onChangeText={setDuration}
                keyboardType="number-pad"
                containerClassName="mb-0"
              />
            </View>
            <Text className="text-caption text-text-tertiary pb-1">min</Text>
          </View>
        </View>

        {showDistance && (
          <Input
            label="Target distance (km, optional)"
            value={distance}
            onChangeText={setDistance}
            keyboardType="decimal-pad"
          />
        )}

        {!showDetails ? (
          <Pressable onPress={() => setShowDetails(true)} className="mb-4" hitSlop={8}>
            <Text className="text-caption text-accent font-semibold">Add details</Text>
          </Pressable>
        ) : (
          <Input label="Note (optional)" value={note} onChangeText={setNote} multiline />
        )}

        {!isSolo && (
          <View className="mb-4">
            <Text className="text-caption text-text-secondary mb-2 font-medium uppercase tracking-wider">
              Visibility
            </Text>
            <View className="flex-row rounded-lg border border-border overflow-hidden mb-2">
              <Pressable
                onPress={() => setVisibility('crew')}
                className={cn(
                  'flex-1 py-2.5 items-center',
                  visibility === 'crew' ? 'bg-accent-dim' : 'bg-surface'
                )}
              >
                <Text
                  className={cn(
                    'text-caption font-semibold',
                    visibility === 'crew' ? 'text-accent' : 'text-text-secondary'
                  )}
                >
                  Shared with Crew
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setVisibility('private')}
                className={cn(
                  'flex-1 py-2.5 items-center border-l border-border',
                  visibility === 'private' ? 'bg-accent-dim' : 'bg-surface'
                )}
              >
                <Text
                  className={cn(
                    'text-caption font-semibold',
                    visibility === 'private' ? 'text-accent' : 'text-text-secondary'
                  )}
                >
                  Private
                </Text>
              </Pressable>
            </View>
            <Text className="text-caption text-text-tertiary">
              Shared sessions appear on your Crew calendar.
            </Text>
          </View>
        )}

        <Button title={saveLabel} onPress={handleSave} className="mt-2 mb-4" />
      </ScrollView>
    </BottomSheet>
  );
}

interface SkipSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (reason: SkipReason) => void;
}

export function SkipSheet({ visible, onClose, onConfirm }: SkipSheetProps) {
  const [reason, setReason] = useState<SkipReason>('work');

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Skip this session">
      <Text className="text-body text-text-secondary mb-4">
        Life happens. A quick reason helps your Crew plan around it.
      </Text>
      {SKIP_REASONS.map((r) => (
        <SelectOption
          key={r.value}
          label={r.label}
          selected={reason === r.value}
          onPress={() => setReason(r.value as SkipReason)}
        />
      ))}
      <Button title="Confirm Skip" variant="outline" onPress={() => onConfirm(reason)} className="mt-4" />
    </BottomSheet>
  );
}

interface MoveSheetProps {
  visible: boolean;
  onClose: () => void;
  weekDays: { label: string; dateKey: string }[];
  currentDate: string;
  onMove: (newDate: string, share: boolean) => void;
}

export function MoveSheet({ visible, onClose, weekDays, currentDate, onMove }: MoveSheetProps) {
  const [selected, setSelected] = useState('');
  const [share, setShare] = useState(false);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Move session">
      <Text className="text-body text-text-secondary mb-4">Choose another day this week.</Text>
      {weekDays
        .filter((d) => d.dateKey !== currentDate)
        .map((d) => (
          <SelectOption
            key={d.dateKey}
            label={d.label}
            selected={selected === d.dateKey}
            onPress={() => setSelected(d.dateKey)}
          />
        ))}
      <SelectOption label="Share move with Crew" selected={share} onPress={() => setShare(!share)} />
      <Button
        title="Move Session"
        onPress={() => selected && onMove(selected, share)}
        disabled={!selected}
        className="mt-4"
      />
    </BottomSheet>
  );
}

interface CopyLastWeekSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  conflictCount: number;
}

export function CopyLastWeekSheet({
  visible,
  onClose,
  onConfirm,
  conflictCount,
}: CopyLastWeekSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Copy Last Week">
      <Text className="text-body text-text-secondary mb-4">
        {conflictCount > 0
          ? `${conflictCount} day${conflictCount === 1 ? '' : 's'} already have workouts. Copying will replace sessions on those days.`
          : 'Copy last week\u2019s workouts into this week?'}
      </Text>
      <Button title="Copy Sessions" onPress={onConfirm} className="mb-2" />
      <Button title="Cancel" variant="outline" onPress={onClose} />
    </BottomSheet>
  );
}

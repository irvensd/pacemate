import { View, Text } from 'react-native';
import { CheckCircle2, Circle, Clock } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { WORKOUT_TYPE_LABELS } from '@/types';
import type { Profile, Workout, WeeklyCommitment } from '@/types';
import type { AppDataSnapshot } from '@/types/appData';
import { useRouter } from 'expo-router';
import { formatDateKey, isDateToday } from '@/lib/utils';
import { getSessionsForWeek } from '@/lib/crew/helpers';
import { getMondayWeekStart } from '@/lib/utils';

interface CommitmentCardProps {
  user: Profile;
  partner: Profile | null;
  userCommitment?: WeeklyCommitment;
  userWorkouts: Workout[];
  partnerWorkouts: Workout[];
  appData?: AppDataSnapshot;
}

export function CommitmentCard({
  user,
  partner,
  userCommitment,
  userWorkouts,
  partnerWorkouts,
  appData,
}: CommitmentCardProps) {
  const router = useRouter();
  const todayKey = formatDateKey(new Date());

  const todayPlanned = appData
    ? getSessionsForWeek(appData, getMondayWeekStart(), user.id).find(
        (s) => s.scheduled_date === todayKey && s.status === 'planned'
      )
    : null;

  const userCompletedToday = userWorkouts.some(
    (w) => w.completed_at && !w.skipped && isDateToday(w.completed_at)
  );
  const partnerCompletedToday = partner
    ? partnerWorkouts.some((w) => w.completed_at && !w.skipped && isDateToday(w.completed_at))
    : false;

  const todayWorkout = userWorkouts.find(
    (w) => w.completed_at && !w.skipped && isDateToday(w.completed_at)
  );

  const workoutLabel = todayPlanned
    ? WORKOUT_TYPE_LABELS[todayPlanned.workout_type]
    : todayWorkout
      ? WORKOUT_TYPE_LABELS[todayWorkout.workout_type]
      : userCommitment?.planned_days.includes(new Date().getDay())
        ? 'Hybrid Conditioning'
        : 'Rest Day';

  const checkInParams = todayPlanned
    ? {
        sessionId: todayPlanned.id,
        workoutType: todayPlanned.workout_type,
        title: todayPlanned.title,
        duration: todayPlanned.target_duration_minutes?.toString() ?? '',
      }
    : undefined;

  return (
    <Card className="mb-4">
      <Text className="text-overline text-text-tertiary uppercase mb-3">Today&apos;s Commitment</Text>
      <View className="flex-row items-center mb-4">
        <Clock size={18} color="#B8FF00" />
        <Text className="text-title text-text-primary font-semibold ml-2">{workoutLabel}</Text>
      </View>

      <View className="flex-row gap-4 mb-5">
        <View className="flex-1 flex-row items-center gap-2">
          <Avatar name={`${user.first_name} ${user.last_name}`} uri={user.avatar_url} size="sm" />
          {userCompletedToday ? (
            <CheckCircle2 size={16} color="#B8FF00" />
          ) : (
            <Circle size={16} color="#636366" />
          )}
          <Text className="text-caption text-text-secondary">You</Text>
        </View>
        {partner && (
          <View className="flex-1 flex-row items-center gap-2">
            <Avatar name={`${partner.first_name} ${partner.last_name}`} uri={partner.avatar_url} size="sm" />
            {partnerCompletedToday ? (
              <CheckCircle2 size={16} color="#B8FF00" />
            ) : (
              <Circle size={16} color="#636366" />
            )}
            <Text className="text-caption text-text-secondary">{partner.first_name}</Text>
          </View>
        )}
      </View>

      <Button
        title={userCompletedToday ? 'View Crew Activity' : todayPlanned ? 'Check In' : 'Log Workout'}
        onPress={() =>
          router.push(
            checkInParams
              ? { pathname: '/check-in', params: checkInParams }
              : '/check-in'
          )
        }
      />
    </Card>
  );
}

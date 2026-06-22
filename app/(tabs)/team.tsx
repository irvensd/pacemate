import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MessageCircle } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser, usePartner, useTeam, useUserCommitment, usePartnerCommitment, usePartnerId } from '@/hooks/useTeamData';
import { ScreenContainer, SectionHeader } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { CountdownCard } from '@/components/home/CountdownCard';
import { PartnerCard } from '@/components/team/PartnerCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BottomSheet, SelectOption } from '@/components/ui/BottomSheet';
import { calculateReadiness, getPartnerStatus } from '@/lib/readiness';
import { daysUntil, isThisWeek, formatRelativeTime, generateId } from '@/lib/utils';
import { DAY_LABELS } from '@/types';
import { useState } from 'react';
import { ProgressRing } from '@/components/ui/ProgressRing';

const NUDGES = [
  'You got training today?',
  'We need a strategy check-in.',
  'Proud of your consistency.',
  "Let's lock in this week.",
];

export default function TeamScreen() {
  const router = useRouter();
  const demoState = useAuthStore((s) => s.demoState);
  const updateDemoState = useAuthStore((s) => s.updateDemoState);
  const user = useCurrentUser();
  const partner = usePartner();
  const team = useTeam();
  const userCommitment = useUserCommitment();
  const partnerCommitment = usePartnerCommitment();
  const partnerId = usePartnerId();
  const [nudgeOpen, setNudgeOpen] = useState(false);
  const [nudgeSent, setNudgeSent] = useState(false);

  if (!demoState || !user || !partner || !team) return null;

  const readiness = calculateReadiness(
    user.id,
    partnerId,
    demoState.workouts,
    demoState.stationScores,
    userCommitment,
    partnerCommitment,
    daysUntil(team.race_date)
  );

  const getSessions = (profileId: string) =>
    demoState.workouts.filter(
      (w) => w.profile_id === profileId && !w.skipped && w.completed_at && isThisWeek(w.completed_at)
    ).length;

  const getStreak = (profileId: string) => {
    const r = calculateReadiness(profileId, partnerId, demoState.workouts, demoState.stationScores, userCommitment, partnerCommitment, daysUntil(team.race_date));
    return profileId === user.id ? r.streakDays : r.partnerStreakDays;
  };

  const getLastActivity = (profileId: string) => {
    const w = demoState.workouts
      .filter((w) => w.profile_id === profileId && w.completed_at)
      .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime())[0];
    return w?.completed_at ?? null;
  };

  const sendNudge = async (message: string) => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateDemoState((state) => ({
      ...state,
      activityFeed: [
        {
          id: generateId(),
          team_id: team.id,
          profile_id: user.id,
          activity_type: 'partner_nudge' as const,
          metadata: { message },
          created_at: new Date().toISOString(),
        },
        ...state.activityFeed,
      ],
    }));
    setNudgeOpen(false);
    setNudgeSent(true);
    setTimeout(() => setNudgeSent(false), 3000);
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title={team.name} subtitle={`${team.race_name} · ${daysUntil(team.race_date)} days out`} />

      <View className="flex-row items-center justify-center mb-6">
        <ProgressRing progress={readiness.score} size={80} strokeWidth={5} label={`${readiness.score}`} sublabel="Team Ready" />
      </View>

      <View className="flex-row gap-3 mb-6">
        <PartnerCard
          profile={user}
          sessionsCompleted={getSessions(user.id)}
          streak={getStreak(user.id)}
          lastActivity={getLastActivity(user.id)}
          status="on_track"
        />
        <PartnerCard
          profile={partner}
          sessionsCompleted={getSessions(partner.id)}
          streak={getStreak(partner.id)}
          lastActivity={getLastActivity(partner.id)}
          status={getPartnerStatus(partner.id, demoState.workouts, partnerCommitment)}
          isPartner
        />
      </View>

      <SectionHeader title="Shared Calendar" />
      <Card className="mb-4">
        <View className="flex-row justify-between mb-3">
          {DAY_LABELS.map((d) => (
            <Text key={d} className="text-caption text-text-tertiary w-10 text-center">{d}</Text>
          ))}
        </View>
        <View className="flex-row justify-between">
          {DAY_LABELS.map((_, i) => {
            const userDay = userCommitment?.planned_days.includes(i);
            const partnerDay = partnerCommitment?.planned_days.includes(i);
            return (
              <View key={i} className="w-10 h-10 items-center justify-center">
                {userDay && <View className="w-3 h-3 rounded-full bg-accent mb-0.5" />}
                {partnerDay && <View className="w-3 h-3 rounded-full bg-secondary" />}
              </View>
            );
          })}
        </View>
        <View className="flex-row gap-4 mt-3">
          <View className="flex-row items-center gap-1.5">
            <View className="w-2.5 h-2.5 rounded-full bg-accent" />
            <Text className="text-caption text-text-secondary">You</Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="w-2.5 h-2.5 rounded-full bg-secondary" />
            <Text className="text-caption text-text-secondary">{partner.first_name}</Text>
          </View>
        </View>
      </Card>

      <SectionHeader title="Shared Notes" />
      {demoState.teamNotes.map((note) => {
        const author = demoState.profiles.find((p) => p.id === note.profile_id);
        return (
          <Card key={note.id} className="mb-2 py-3">
            <Text className="text-caption text-text-tertiary mb-1">
              {author?.first_name} · {formatRelativeTime(note.created_at)}
            </Text>
            <Text className="text-body text-text-primary">{note.content}</Text>
          </Card>
        );
      })}

      {nudgeSent && (
        <Text className="text-caption text-accent text-center mb-2">Nudge sent to {partner.first_name}!</Text>
      )}

      <Button
        title="Nudge Partner"
        variant="outline"
        onPress={() => setNudgeOpen(true)}
        className="mt-4 mb-6"
      />

      <BottomSheet visible={nudgeOpen} onClose={() => setNudgeOpen(false)} title="Send a nudge">
        {NUDGES.map((msg) => (
          <SelectOption key={msg} label={msg} onPress={() => sendNudge(msg)} />
        ))}
      </BottomSheet>
    </ScreenContainer>
  );
}

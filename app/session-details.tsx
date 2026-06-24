import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { InviteTypeSheet } from '@/components/accountability/InviteTypeSheet';
import { SharedWorkoutCard } from '@/components/accountability/SharedWorkoutCard';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useSubscription } from '@/hooks/useSubscription';
import { useSessionAccountabilityInvites } from '@/hooks/useAccountability';
import { useAllSessionsQuery, useSessionMutations } from '@/hooks/queries/useSupabaseQueries';
import { ACCOUNTABILITY_COPY } from '@/lib/accountability/copy';
import { getSwappableTemplates } from '@/lib/training-engine/workoutSubstitutions';
import { getWorkoutTemplateFromLibrary } from '@/lib/training-engine/templates/registry';
import { getSessionBlockCount } from '@/lib/planner/sessionDisplay';
import { ONBOARDING_COPY } from '@/lib/onboarding/planCopy';
import { WORKOUT_TYPE_LABELS, type WorkoutBlockKind } from '@/types';
import { formatDayLabel, parseDateKey } from '@/lib/utils';

const BLOCK_LABELS: Record<WorkoutBlockKind, string> = {
  warm_up: 'Warm-Up',
  main: 'Main Work',
  finisher: 'Finisher',
  other: 'Notes',
};

export default function SessionDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const { hasFeature } = useSubscription();
  const { data: allSessions } = useAllSessionsQuery();
  const { skipSession: skipSessionMutation } = useSessionMutations();
  const [showOriginalPlan, setShowOriginalPlan] = useState(false);
  const [inviteTypeOpen, setInviteTypeOpen] = useState(false);
  const sessionInvites = useSessionAccountabilityInvites(id);
  const activeTrainInvite = sessionInvites.find(
    (i) => i.invite_type === 'train_together' && i.status === 'accepted'
  );

  const session = allSessions?.find((s) => s.id === id);
  if (!session) {
    return (
      <ScreenContainer noSafeTop>
        <ScreenHeader title="Session" showBack />
        <Text className="text-body text-text-secondary">Session not found.</Text>
      </ScreenContainer>
    );
  }

  const isOwner = session.profile_id === user?.id;
  const isGenerated = session.plan_origin === 'generated';
  const isImported = session.plan_origin === 'imported';
  const template = session.generated_from_template_id
    ? getWorkoutTemplateFromLibrary(session.generated_from_template_id)
    : undefined;
  const swaps = template ? getSwappableTemplates(template) : [];
  const showLegacyInstructions = hasFeature('detailed_session_instructions') || !isGenerated;
  const blocks = session.workout_blocks ?? [];
  const blockCount = getSessionBlockCount(session);

  const skipSession = async () => {
    await skipSessionMutation.mutateAsync({ sessionId: session.id, reason: 'other' });
    router.back();
  };

  const swapWorkout = async (templateId: string) => {
    const next = getWorkoutTemplateFromLibrary(templateId);
    if (!next) return;
    // Template swap persistence is handled when adaptive planning is wired to Supabase.
  };

  return (
    <ScreenContainer noSafeTop>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={session.title}
          subtitle={WORKOUT_TYPE_LABELS[session.workout_type]}
          showBack
        />

        {session.session_priority === 'essential' && (
          <Text className="text-overline text-accent uppercase mb-2 px-4">Essential session</Text>
        )}

        <Card className="mb-3 mx-4">
          <Text className="text-overline text-text-tertiary uppercase mb-1">Scheduled</Text>
          <Text className="text-body text-text-primary">
            {formatDayLabel(parseDateKey(session.scheduled_date))}
            {session.scheduled_time ? ` at ${session.scheduled_time}` : ''}
          </Text>
          <Text className="text-caption text-text-secondary mt-1">
            {session.target_duration_minutes ? `${session.target_duration_minutes} min` : 'Flexible duration'}
            {session.category_label ? ` · ${session.category_label}` : session.intensity ? ` · ${session.intensity}` : ''}
            {blockCount > 0 ? ` · ${blockCount} workout block${blockCount === 1 ? '' : 's'}` : ''}
          </Text>
          {session.focus && (
            <Text className="text-caption text-text-tertiary mt-1">Focus: {session.focus}</Text>
          )}
          {session.equipment_label && (
            <Text className="text-caption text-text-tertiary mt-0.5">Equipment: {session.equipment_label}</Text>
          )}
        </Card>

        {session.purpose && (
          <Card className="mb-3 mx-4">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Purpose</Text>
            <Text className="text-body text-text-primary">{session.purpose}</Text>
          </Card>
        )}

        {session.why_this_matters && (
          <Card className="mb-3 mx-4">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Why this matters</Text>
            <Text className="text-body text-text-primary">{session.why_this_matters}</Text>
          </Card>
        )}

        {blocks.length > 0 &&
          blocks.map((block, index) => (
            <Card key={`${block.kind}-${index}`} className="mb-3 mx-4">
              <Text className="text-overline text-text-tertiary uppercase mb-1">
                {block.title ?? BLOCK_LABELS[block.kind]}
              </Text>
              {block.items.map((item, i) => (
                <Text key={i} className="text-body text-text-primary mb-1">
                  • {item}
                </Text>
              ))}
            </Card>
          ))}

        {blocks.length === 0 && showLegacyInstructions && session.instructions && (
          <>
            <Card className="mb-3 mx-4">
              <Text className="text-overline text-text-tertiary uppercase mb-1">Warm-up</Text>
              <Text className="text-body text-text-primary">{session.instructions.warmUp}</Text>
            </Card>
            <Card className="mb-3 mx-4">
              <Text className="text-overline text-text-tertiary uppercase mb-1">Main set</Text>
              <Text className="text-body text-text-primary">{session.instructions.mainSet}</Text>
            </Card>
            <Card className="mb-3 mx-4">
              <Text className="text-overline text-text-tertiary uppercase mb-1">Cool-down</Text>
              <Text className="text-body text-text-primary">{session.instructions.coolDown}</Text>
            </Card>
            <Card className="mb-3 mx-4">
              <Text className="text-overline text-text-tertiary uppercase mb-1">Target effort</Text>
              <Text className="text-body text-text-primary">{session.instructions.targetEffort}</Text>
            </Card>
          </>
        )}

        {session.substitution_options && session.substitution_options.length > 0 && (
          <Card className="mb-3 mx-4">
            <Text className="text-overline text-text-tertiary uppercase mb-1">Substitutions</Text>
            {session.substitution_options.map((s, i) => (
              <Text key={i} className="text-caption text-text-secondary mb-1">{s}</Text>
            ))}
          </Card>
        )}

        {activeTrainInvite && <SharedWorkoutCard invite={activeTrainInvite} />}

        {isOwner && isGenerated && swaps.length > 0 && hasFeature('equipment_substitutions') && (
          <View className="mx-4 mb-3">
            <Text className="text-caption text-text-secondary mb-2 uppercase tracking-wider">Swap workout</Text>
            {swaps.slice(0, 3).map((w) => (
              <Button
                key={w.id}
                title={w.title}
                variant="outline"
                size="sm"
                onPress={() => swapWorkout(w.id)}
                className="mb-2"
              />
            ))}
          </View>
        )}

        {isOwner && session.status === 'planned' && (
          <View className="mx-4 mb-4 gap-2">
            <Button
              title="Complete Session"
              onPress={() =>
                router.push({
                  pathname: '/check-in',
                  params: {
                    sessionId: session.id,
                    workoutType: session.workout_type,
                    title: session.title,
                    duration: session.target_duration_minutes?.toString() ?? '',
                  },
                })
              }
            />
            <Button title="Log Details" variant="outline" onPress={() => router.push('/check-in')} />
            <View className="flex-row gap-2">
              <Button title="Move" variant="outline" className="flex-1" onPress={() => router.push('/plan-week')} />
              <Button title="Skip" variant="outline" className="flex-1" onPress={skipSession} />
              <Button title="Edit" variant="outline" className="flex-1" onPress={() => router.push('/plan-week')} />
            </View>
            <Button
              title={ACCOUNTABILITY_COPY.inviteAction}
              variant="outline"
              onPress={() => setInviteTypeOpen(true)}
            />
          </View>
        )}

        {(isImported || session.original_plan_text) && (
          <View className="mx-4 mb-8">
            <Pressable onPress={() => setShowOriginalPlan(true)}>
              <Text className="text-caption text-accent font-semibold text-center">
                {ONBOARDING_COPY.viewOriginalPlan}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <BottomSheet
        visible={showOriginalPlan}
        onClose={() => setShowOriginalPlan(false)}
        title={ONBOARDING_COPY.viewOriginalPlan}
      >
        <ScrollView className="max-h-80">
          <Text className="text-body text-text-primary whitespace-pre-wrap">
            {session.original_plan_text ?? session.note ?? 'No original plan text saved.'}
          </Text>
        </ScrollView>
      </BottomSheet>

      <InviteTypeSheet
        visible={inviteTypeOpen}
        onClose={() => setInviteTypeOpen(false)}
        onSelect={(type) =>
          router.push({
            pathname: '/accountability-invite',
            params: { sessionId: session.id, inviteType: type },
          })
        }
      />
    </ScreenContainer>
  );
}

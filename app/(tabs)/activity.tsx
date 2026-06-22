import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Heart } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { getActivityMessage } from '@/components/activity/ActivityItem';
import { formatRelativeTime, generateId } from '@/lib/utils';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { useCurrentUser } from '@/hooks/useTeamData';

export default function ActivityScreen() {
  const demoState = useAuthStore((s) => s.demoState);
  const updateDemoState = useAuthStore((s) => s.updateDemoState);
  const user = useCurrentUser();
  const [commentActivityId, setCommentActivityId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  if (!demoState || !user) return null;

  const react = async (activityId: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const existing = demoState.reactions.find(
      (r) => r.activity_id === activityId && r.profile_id === user.id
    );
    if (existing) return;

    await updateDemoState((state) => ({
      ...state,
      reactions: [
        ...state.reactions,
        {
          id: generateId(),
          activity_id: activityId,
          profile_id: user.id,
          reaction_type: 'fist_bump',
          created_at: new Date().toISOString(),
        },
      ],
    }));
  };

  const addComment = async () => {
    if (!commentActivityId || !commentText.trim()) return;
    await updateDemoState((state) => ({
      ...state,
      comments: [
        ...state.comments,
        {
          id: generateId(),
          activity_id: commentActivityId,
          profile_id: user.id,
          content: commentText.trim(),
          created_at: new Date().toISOString(),
        },
      ],
    }));
    setCommentText('');
    setCommentActivityId(null);
  };

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Activity" subtitle="Team updates and milestones" />

      {demoState.activityFeed.map((item) => {
        const profile = demoState.profiles.find((p) => p.id === item.profile_id);
        const reactions = demoState.reactions.filter((r) => r.activity_id === item.id);
        const comments = demoState.comments.filter((c) => c.activity_id === item.id);
        const userReacted = reactions.some((r) => r.profile_id === user.id);

        return (
          <Card key={item.id} className="mb-3">
            <View className="flex-row gap-3 mb-3">
              <Avatar
                name={profile ? `${profile.first_name} ${profile.last_name}` : '?'}
                uri={profile?.avatar_url}
                size="md"
              />
              <View className="flex-1">
                <Text className="text-body text-text-primary leading-6">
                  {getActivityMessage(item, profile)}
                </Text>
                <Text className="text-caption text-text-tertiary mt-1">
                  {formatRelativeTime(item.created_at)}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 border-t border-border pt-3">
              <Pressable onPress={() => react(item.id)} className="flex-row items-center gap-1.5">
                <Heart
                  size={18}
                  color={userReacted ? '#B8FF00' : '#636366'}
                  fill={userReacted ? '#B8FF00' : 'transparent'}
                />
                <Text className={`text-caption ${userReacted ? 'text-accent' : 'text-text-tertiary'}`}>
                  {reactions.length > 0 ? reactions.length : 'Fist bump'}
                </Text>
              </Pressable>
              <Pressable onPress={() => setCommentActivityId(item.id)}>
                <Text className="text-caption text-text-tertiary">
                  {comments.length > 0 ? `${comments.length} comments` : 'Comment'}
                </Text>
              </Pressable>
            </View>

            {comments.map((c) => {
              const author = demoState.profiles.find((p) => p.id === c.profile_id);
              return (
                <View key={c.id} className="mt-2 pl-3 border-l-2 border-border">
                  <Text className="text-caption text-text-secondary">
                    <Text className="text-text-primary font-semibold">{author?.first_name}: </Text>
                    {c.content}
                  </Text>
                </View>
              );
            })}
          </Card>
        );
      })}

      <BottomSheet
        visible={!!commentActivityId}
        onClose={() => setCommentActivityId(null)}
        title="Add encouragement"
      >
        <TextInput
          className="bg-surface border border-border rounded-lg px-4 py-3 text-body text-text-primary mb-4"
          placeholder="Write something encouraging..."
          placeholderTextColor="#636366"
          value={commentText}
          onChangeText={setCommentText}
          multiline
        />
        <Button title="Post" onPress={addComment} />
      </BottomSheet>
    </ScreenContainer>
  );
}

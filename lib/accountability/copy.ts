import type { WorkoutInviteType } from '@/types';

export const ACCOUNTABILITY_COPY = {
  inviteAction: 'Invite Accountability',
  trainWithMeTitle: 'Train With Me',
  trainWithMeDescription: 'Invite someone to do this session with you.',
  keepAccountableTitle: 'Keep Me Accountable',
  keepAccountableDescription: 'Invite someone to check in and help you follow through.',
  sendInvite: 'Send Invite',
  addToCalendar: 'Add Plan to My Calendar',
  homeSectionTitle: 'Accountability',
  inboxTitle: 'Accountability Requests',
  supportTitle: 'Support Your Buddy',
  markSupported: 'Mark as supported',
  didTheyComplete: 'Did you get it done?',
  viewInbox: 'View requests',
} as const;

export function defaultInviteMessage(
  inviteType: WorkoutInviteType,
  sessionTitle: string,
  dayLabel?: string
): string {
  const when = dayLabel ? `${dayLabel}'s ` : '';
  if (inviteType === 'train_together') {
    return `Join me for ${when}${sessionTitle} on Veyrivo.`;
  }
  return `Keep me accountable for my ${sessionTitle} session.`;
}

export function getAccountabilityLink(token: string): string {
  return `veyrivo://accountability?token=${encodeURIComponent(token)}`;
}

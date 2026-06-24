import type { PlanSource } from '@/types';

export const PLAN_SOURCE_COPY: Record<
  PlanSource,
  { title: string; description: string }
> = {
  veyrivo_guided: {
    title: 'Start with a Veyrivo Plan',
    description:
      'Use an event-specific starter plan built around your race date, availability, equipment, and experience.',
  },
  imported: {
    title: 'Import My Existing Plan',
    description:
      'Paste a plan from a coach, ChatGPT, notes, or another program. Veyrivo turns it into a daily training calendar.',
  },
  simple_manual: {
    title: 'Build a Simple Plan',
    description:
      'Create a few weekly sessions yourself and use Veyrivo for structure and accountability.',
  },
};

export const ONBOARDING_COPY = {
  planSourceTitle: 'How should Veyrivo support you?',
  importPasteTitle: 'Bring your plan into Veyrivo',
  importPasteSubtitle: 'Paste your current training plan and we\'ll organize it into your week.',
  importReviewTitle: 'Review your imported plan',
  importReviewCta: 'Add Plan to My Calendar',
  simplePlanTitle: 'Build a Simple Plan',
  simplePlanCommitment: 'How many sessions are you committing to this week?',
  planGenerating: 'Building your Veyrivo plan…',
  guidedContinue: 'Start with a Veyrivo Plan',
  viewOriginalPlan: 'View Original Plan',
} as const;

export function planSourceLabel(source: PlanSource): string {
  return PLAN_SOURCE_COPY[source].title;
}

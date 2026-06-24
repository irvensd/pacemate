import type { PlanBuilderInput } from '@/types';

export function validatePlanBuilderInput(input: Partial<PlanBuilderInput>): string[] {
  const errors: string[] = [];
  if (!input.eventName?.trim()) errors.push('Event name is required.');
  if (!input.raceDate) errors.push('Race date is required.');
  if (!input.trainingDaysPerWeek) errors.push('Training days per week is required.');
  if (!input.preferredTrainingDays?.length) errors.push('Select at least one training day.');
  return errors;
}

export function canGenerateAdaptivePlan(eventType: string): boolean {
  return eventType === 'hybrid_singles';
}

export function shouldShowDoublesPlaceholder(eventType: string): boolean {
  return eventType === 'hybrid_doubles';
}

export function validateGeneratedPlanSafety(input: PlanBuilderInput): {
  conservative: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  let conservative = false;

  if (input.limitationsMode === 'injury_medical') {
    conservative = true;
    reasons.push('Injury or medical limitation selected — conservative plan enforced.');
  }
  if (input.currentTrainingFrequency === '0_1') {
    conservative = true;
    reasons.push('Low current frequency — starting with foundation emphasis.');
  }
  if (Object.keys(input.baselines).length < 2) {
    conservative = true;
    reasons.push('Limited baseline data — baseline tests scheduled across early weeks.');
  }
  if (input.limitationsMode === 'lower_impact') {
    reasons.push('Lower-impact running options applied where available.');
  }

  return { conservative, reasons };
}

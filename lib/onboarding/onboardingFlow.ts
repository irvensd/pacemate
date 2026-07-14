import type { OnboardingSoloRaceData, PlanSource } from '@/types';
import { resolvePlanSource } from '@/lib/onboarding/eventCapabilities';

/** Training-setup funnel always uses a fixed 6-step progress label. */
export function getOnboardingTotalSteps(_data?: Partial<OnboardingSoloRaceData>): number {
  return 6;
}

export function isManualOnboarding(data: Partial<OnboardingSoloRaceData>): boolean {
  const source = resolvePlanSource(data);
  return source === 'simple_manual' || data.planningMode === 'manual';
}

export function isGeneratedOnboarding(data: Partial<OnboardingSoloRaceData>): boolean {
  const source = resolvePlanSource(data);
  return source === 'veyrivo_guided' || data.planningMode === 'generated';
}

export function isImportedOnboarding(data: Partial<OnboardingSoloRaceData>): boolean {
  return resolvePlanSource(data) === 'imported';
}

export function isGuidedOnboarding(data: Partial<OnboardingSoloRaceData>): boolean {
  return isGeneratedOnboarding(data);
}

export function planSourceFromData(data: Partial<OnboardingSoloRaceData>): PlanSource | undefined {
  return resolvePlanSource(data);
}

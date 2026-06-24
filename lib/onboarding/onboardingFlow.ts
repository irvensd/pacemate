import type { OnboardingSoloRaceData, PlanSource } from '@/types';
import { resolvePlanSource } from '@/lib/onboarding/eventCapabilities';

export function getOnboardingTotalSteps(data: Partial<OnboardingSoloRaceData>): number {
  const source = resolvePlanSource(data);
  if (source === 'imported') return 3;
  if (source === 'simple_manual') return 3;
  if (source === 'veyrivo_guided') return 6;
  if (data.planningMode === 'manual') return 3;
  if (data.planningMode === 'generated') return 6;
  return 4;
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

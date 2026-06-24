import type { EquipmentItem, WorkoutTemplate } from '@/types';
import { WORKOUT_LIBRARY } from './workoutLibrary';

export interface SubstitutionOption {
  id: string;
  label: string;
  intent: string;
  missingEquipment: EquipmentItem[];
}

export const SUBSTITUTION_MAP: SubstitutionOption[] = [
  {
    id: 'sled-incline-march',
    label: 'Incline treadmill march',
    intent: 'Closest available training substitute for sled push loading pattern.',
    missingEquipment: ['sled_push'],
  },
  {
    id: 'sled-heavy-walk',
    label: 'Heavy weighted walking incline',
    intent: 'Closest available training substitute for horizontal push force.',
    missingEquipment: ['sled_push'],
  },
  {
    id: 'sled-lower-circuit',
    label: 'Lower-body strength circuit',
    intent: 'Builds leg drive when sled is unavailable.',
    missingEquipment: ['sled_push', 'sled_pull'],
  },
  {
    id: 'ski-band-pulldown',
    label: 'Banded pulldown intervals',
    intent: 'Closest available training substitute for upper-body pulling rhythm.',
    missingEquipment: ['ski_erg'],
  },
  {
    id: 'ski-db-pullover',
    label: 'Dumbbell pullover intervals',
    intent: 'Mimics overhead pull pattern without Ski Erg.',
    missingEquipment: ['ski_erg'],
  },
  {
    id: 'row-hinge-circuit',
    label: 'Cardio + hip-hinge circuit',
    intent: 'Closest available training substitute for row endurance.',
    missingEquipment: ['row_erg'],
  },
  {
    id: 'wall-ball-thruster',
    label: 'Thruster variation',
    intent: 'Closest available training substitute for wall ball power endurance.',
    missingEquipment: ['wall_ball_target'],
  },
  {
    id: 'wall-ball-squat-press',
    label: 'Squat-to-press variation',
    intent: 'Builds squat and press endurance without a target.',
    missingEquipment: ['wall_ball_target'],
  },
  {
    id: 'carry-suitcase',
    label: 'Suitcase carry intervals',
    intent: 'Closest available training substitute for grip and carry endurance.',
    missingEquipment: ['dumbbells', 'kettlebells'],
  },
];

export function getSubstitutionsForEquipment(
  required: EquipmentItem[],
  available: EquipmentItem[]
): string[] {
  const missing = required.filter((e) => !available.includes(e));
  if (missing.length === 0) return [];

  return SUBSTITUTION_MAP.filter((s) =>
    s.missingEquipment.some((m) => missing.includes(m))
  ).map((s) => `${s.label} — ${s.intent}`);
}

export function applyEquipmentSubstitutions(
  template: WorkoutTemplate,
  available: EquipmentItem[]
): { template: WorkoutTemplate; substitutions: string[] } {
  const subs = getSubstitutionsForEquipment(template.requiredEquipment, available);
  if (subs.length === 0) return { template, substitutions: [] };

  const note = subs[0];
  return {
    template: {
      ...template,
      mainSet: `${template.mainSet}\n\nSubstitution: ${note}`,
    },
    substitutions: subs,
  };
}

export function getSwappableTemplates(template: WorkoutTemplate): WorkoutTemplate[] {
  return WORKOUT_LIBRARY.filter(
    (w) => w.swapGroup === template.swapGroup && w.id !== template.id
  );
}

import type { PlanPhase } from '@/types';
import { daysUntil } from '@/lib/utils';
import type { PhaseSchedule } from './planTypes';

export function getWeeksUntilRace(raceDate: string): number {
  return Math.max(1, Math.ceil(daysUntil(raceDate) / 7));
}

export function computePhaseSchedule(raceDate: string): {
  phases: PhaseSchedule[];
  totalWeeks: number;
  isShortPlan: boolean;
  shortPlanMessage: string | null;
} {
  const totalWeeks = getWeeksUntilRace(raceDate);
  const isShortPlan = totalWeeks < 5;

  if (isShortPlan) {
    return {
      totalWeeks,
      isShortPlan: true,
      shortPlanMessage:
        'Your race is close. Veyrivo will focus on preparation and execution, not aggressive fitness jumps.',
      phases: [
        { phase: 'race_readiness', weekCount: Math.ceil(totalWeeks * 0.85), startWeek: 1, endWeek: totalWeeks - 1 },
        { phase: 'taper', weekCount: 1, startWeek: totalWeeks, endWeek: totalWeeks },
      ],
    };
  }

  let foundationPct = 0.2;
  let buildPct = 0.4;
  let raceSpecificPct = 0.3;
  let taperPct = 0.1;

  if (totalWeeks >= 14) {
    foundationPct = 0.3;
    buildPct = 0.35;
    raceSpecificPct = 0.25;
    taperPct = 0.1;
  } else if (totalWeeks >= 9) {
    foundationPct = 0.2;
    buildPct = 0.4;
    raceSpecificPct = 0.3;
    taperPct = 0.1;
  } else {
    foundationPct = 0;
    buildPct = 0.35;
    raceSpecificPct = 0.5;
    taperPct = 0.15;
  }

  const foundationWeeks = Math.round(totalWeeks * foundationPct);
  const buildWeeks = Math.round(totalWeeks * buildPct);
  const raceWeeks = Math.round(totalWeeks * raceSpecificPct);
  let taperWeeks = Math.max(1, Math.round(totalWeeks * taperPct));

  let allocated = foundationWeeks + buildWeeks + raceWeeks + taperWeeks;
  while (allocated > totalWeeks) {
    taperWeeks = Math.max(1, taperWeeks - 1);
    allocated = foundationWeeks + buildWeeks + raceWeeks + taperWeeks;
  }
  while (allocated < totalWeeks) {
    allocated++;
  }

  const phases: PhaseSchedule[] = [];
  let week = 1;

  if (foundationWeeks > 0) {
    phases.push({
      phase: 'foundation',
      weekCount: foundationWeeks,
      startWeek: week,
      endWeek: week + foundationWeeks - 1,
    });
    week += foundationWeeks;
  }

  phases.push({
    phase: 'build',
    weekCount: buildWeeks,
    startWeek: week,
    endWeek: week + buildWeeks - 1,
  });
  week += buildWeeks;

  phases.push({
    phase: 'race_specific',
    weekCount: raceWeeks,
    startWeek: week,
    endWeek: week + raceWeeks - 1,
  });
  week += raceWeeks;

  phases.push({
    phase: 'taper',
    weekCount: taperWeeks,
    startWeek: week,
    endWeek: totalWeeks,
  });

  return { phases, totalWeeks, isShortPlan: false, shortPlanMessage: null };
}

export function getPhaseForWeek(weekNumber: number, schedule: PhaseSchedule[]): PlanPhase {
  const match = schedule.find((p) => weekNumber >= p.startWeek && weekNumber <= p.endWeek);
  return match?.phase ?? 'build';
}

export function isRecoveryWeek(weekNumber: number): boolean {
  return weekNumber > 0 && weekNumber % 4 === 0;
}

export function getInitialPhase(raceDate: string): PlanPhase {
  const { phases, isShortPlan } = computePhaseSchedule(raceDate);
  if (isShortPlan) return 'race_readiness';
  return phases[0]?.phase ?? 'foundation';
}

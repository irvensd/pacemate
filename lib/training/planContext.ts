import type { AppDataSnapshot } from '@/types/appData';
import { getActiveContextId } from '@/lib/solo/helpers';

export function getPlanContext(state: AppDataSnapshot) {
  const ctx = getActiveContextId(state);
  return {
    isSolo: ctx.mode === 'solo',
    crewId: ctx.crewId,
    soloCycleId: ctx.soloCycleId,
    ready: !!(ctx.crewId || ctx.soloCycleId),
  };
}

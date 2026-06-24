import type { WorkoutBlockKind, WorkoutType } from '@/types';
import type { ParsedBlock, ParsedDay, ParsedPlan, ParsedSession, ParseWarning } from './types';

const DAY_PATTERNS: { re: RegExp; dayOfWeek: number; label: string }[] = [
  { re: /^#?\s*sunday\b/i, dayOfWeek: 0, label: 'Sunday' },
  { re: /^#?\s*sun\b/i, dayOfWeek: 0, label: 'Sunday' },
  { re: /^#?\s*monday\b/i, dayOfWeek: 1, label: 'Monday' },
  { re: /^#?\s*mon\b/i, dayOfWeek: 1, label: 'Monday' },
  { re: /^#?\s*tuesday\b/i, dayOfWeek: 2, label: 'Tuesday' },
  { re: /^#?\s*tue\b/i, dayOfWeek: 2, label: 'Tuesday' },
  { re: /^#?\s*wednesday\b/i, dayOfWeek: 3, label: 'Wednesday' },
  { re: /^#?\s*wed\b/i, dayOfWeek: 3, label: 'Wednesday' },
  { re: /^#?\s*thursday\b/i, dayOfWeek: 4, label: 'Thursday' },
  { re: /^#?\s*thu\b/i, dayOfWeek: 4, label: 'Thursday' },
  { re: /^#?\s*friday\b/i, dayOfWeek: 5, label: 'Friday' },
  { re: /^#?\s*fri\b/i, dayOfWeek: 5, label: 'Friday' },
  { re: /^#?\s*saturday\b/i, dayOfWeek: 6, label: 'Saturday' },
  { re: /^#?\s*sat\b/i, dayOfWeek: 6, label: 'Saturday' },
];

const BLOCK_KIND_PATTERNS: { re: RegExp; kind: WorkoutBlockKind }[] = [
  { re: /^warm[\s-]?up/i, kind: 'warm_up' },
  { re: /^main\s*(work|set|session)?/i, kind: 'main' },
  { re: /^workout/i, kind: 'main' },
  { re: /^finisher/i, kind: 'finisher' },
  { re: /^cool[\s-]?down/i, kind: 'finisher' },
];

function inferWorkoutType(title: string, category?: string): WorkoutType {
  const text = `${title} ${category ?? ''}`.toLowerCase();
  if (/\b(run|jog|tempo|interval|easy|long run|threshold|fartlek|mile)\b/.test(text)) return 'run';
  if (/\b(strength|lift|squat|deadlift|press)\b/.test(text)) return 'strength';
  if (/\b(hybrid|simulation|conditioning|metcon|stations?)\b/.test(text)) return 'hybrid_conditioning';
  if (/\b(recovery|rest|mobility|stretch)\b/.test(text)) return 'recovery';
  if (/\b(row|ski|sled|wall ball|carry|lunge|burpee)\b/.test(text)) return 'hybrid_conditioning';
  return 'other';
}

function parseDurationMinutes(text: string): number | undefined {
  const match = text.match(/(\d+)\s*(?:min(?:ute)?s?|m\b)/i);
  if (match) return parseInt(match[1], 10);
  return undefined;
}

function parseDayHeading(line: string): { dayOfWeek: number; label: string; title?: string } | null {
  for (const pattern of DAY_PATTERNS) {
    if (pattern.re.test(line.trim())) {
      const rest = line.replace(pattern.re, '').replace(/^[\s\-–:]+/, '').trim();
      return { dayOfWeek: pattern.dayOfWeek, label: pattern.label, title: rest || undefined };
    }
  }
  return null;
}

function parseBlockKind(line: string): WorkoutBlockKind | null {
  const cleaned = line.replace(/^[\-*•\d.)]+\s*/, '').trim();
  for (const pattern of BLOCK_KIND_PATTERNS) {
    if (pattern.re.test(cleaned)) return pattern.kind;
  }
  return null;
}

function isBulletLine(line: string): boolean {
  return /^[\-*•]\s+/.test(line) || /^\d+[.)]\s+/.test(line);
}

function stripBullet(line: string): string {
  return line.replace(/^[\-*•]\s+/, '').replace(/^\d+[.)]\s+/, '').trim();
}

function createSession(title: string, originalLines: string[]): ParsedSession {
  const joined = originalLines.join('\n');
  return {
    title: title || 'Training Session',
    categoryLabel: undefined,
    durationMinutes: parseDurationMinutes(joined),
    blocks: [],
    notes: [],
    workoutType: inferWorkoutType(title),
    originalText: joined,
  };
}

function ensureBlock(session: ParsedSession, kind: WorkoutBlockKind, title?: string): ParsedBlock {
  const existing = session.blocks.find((b) => b.kind === kind && b.title === title);
  if (existing) return existing;
  const block: ParsedBlock = { kind, title, items: [] };
  session.blocks.push(block);
  return block;
}

function finalizeSession(session: ParsedSession): ParsedSession {
  if (session.blocks.length === 0 && session.notes.length > 0) {
    session.blocks.push({ kind: 'main', title: 'Workout', items: [...session.notes] });
    session.notes = [];
  }
  if (!session.categoryLabel) {
    session.categoryLabel = inferCategoryLabel(session);
  }
  if (!session.durationMinutes) {
    session.durationMinutes = estimateDuration(session);
  }
  return session;
}

function inferCategoryLabel(session: ParsedSession): string {
  if (session.workoutType === 'run') return 'Running';
  if (session.workoutType === 'hybrid_conditioning') return 'Hybrid';
  if (session.workoutType === 'strength') return 'Strength';
  if (session.workoutType === 'recovery') return 'Recovery';
  return 'Training';
}

function estimateDuration(session: ParsedSession): number | undefined {
  const itemCount = session.blocks.reduce((n, b) => n + b.items.length, 0) + session.notes.length;
  if (itemCount >= 8) return 75;
  if (itemCount >= 4) return 60;
  if (itemCount >= 2) return 45;
  if (itemCount >= 1) return 30;
  return undefined;
}

export function parsePlanText(rawText: string): ParsedPlan {
  const lines = rawText.split(/\r?\n/);
  const warnings: ParseWarning[] = [];
  const days: ParsedDay[] = [];
  const unscheduled: ParsedSession[] = [];

  const state = {
    currentDay: null as ParsedDay | null,
    currentSession: null as ParsedSession | null,
    currentBlock: null as ParsedBlock | null,
  };
  let orphanLines: string[] = [];

  const flushSession = () => {
    if (!state.currentSession) return;
    finalizeSession(state.currentSession);
    if (state.currentDay) {
      state.currentDay.sessions.push(state.currentSession);
    } else {
      unscheduled.push(state.currentSession);
    }
    state.currentSession = null;
    state.currentBlock = null;
  };

  const flushDay = () => {
    flushSession();
    state.currentDay = null;
  };

  const startSession = (title: string, lineNum: number, originalLine: string): ParsedSession => {
    flushSession();
    state.currentSession = createSession(title, [originalLine]);
    state.currentBlock = null;
    if (!title && state.currentDay) {
      warnings.push({ line: lineNum, message: 'Session missing title — using default name.' });
    }
    return state.currentSession;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) continue;

    const dayHeading = parseDayHeading(trimmed);
    if (dayHeading) {
      flushDay();
      state.currentDay = days.find((d) => d.dayOfWeek === dayHeading.dayOfWeek) ?? {
        dayOfWeek: dayHeading.dayOfWeek,
        dayLabel: dayHeading.label,
        sessions: [],
      };
      if (!days.includes(state.currentDay)) days.push(state.currentDay);
      if (dayHeading.title) {
        startSession(dayHeading.title, i + 1, trimmed);
      }
      continue;
    }

    const blockKind = parseBlockKind(trimmed);
    if (blockKind && state.currentSession) {
      const blockTitle = stripBullet(trimmed);
      state.currentBlock = ensureBlock(state.currentSession, blockKind, blockTitle);
      continue;
    }

    if (isBulletLine(trimmed)) {
      const content = stripBullet(trimmed);
      let activeSession: ParsedSession | null = state.currentSession;
      if (!activeSession && state.currentDay) {
        activeSession = startSession(content.split(/[-–:]/)[0]?.trim() || content, i + 1, trimmed);
      } else if (!activeSession) {
        orphanLines.push(trimmed);
        continue;
      }
      if (state.currentBlock) {
        state.currentBlock.items.push(content);
      } else {
        const kind: WorkoutBlockKind = 'main';
        state.currentBlock = ensureBlock(activeSession, kind);
        state.currentBlock.items.push(content);
      }
      activeSession.originalText += `\n${trimmed}`;
      continue;
    }

    if (/^[-–—]\s*/.test(trimmed) && state.currentDay) {
      const title = trimmed.replace(/^[-–—]\s*/, '').trim();
      startSession(title, i + 1, trimmed);
      continue;
    }

    if (state.currentSession) {
      if (state.currentBlock) {
        state.currentBlock.items.push(trimmed);
      } else {
        state.currentSession.notes.push(trimmed);
      }
      state.currentSession.originalText += `\n${trimmed}`;
      continue;
    }

    if (state.currentDay) {
      startSession(trimmed, i + 1, trimmed);
      continue;
    }

    orphanLines.push(trimmed);
    warnings.push({ line: i + 1, message: 'Unrecognized line — appended to nearest session notes.' });
  }

  flushDay();

  if (orphanLines.length > 0) {
    const session = createSession('Unscheduled', orphanLines);
    session.notes = [...orphanLines];
    finalizeSession(session);
    unscheduled.push(session);
  }

  if (days.length === 0 && unscheduled.length === 0 && rawText.trim()) {
    const session = createSession('Imported Plan', lines.filter((l) => l.trim()));
    session.notes = lines.filter((l) => l.trim());
    finalizeSession(session);
    unscheduled.push(session);
  }

  return { days, unscheduled, warnings, rawText };
}

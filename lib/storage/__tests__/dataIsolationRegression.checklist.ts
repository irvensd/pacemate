/**
 * Manual + API regression checklist for cross-account isolation.
 *
 * Device UI
 * 1. Account A: finish profile, start training setup, save mid-flow (“Do this later”).
 * 2. Settings → Sign Out → create Account B → confirm Home/setup has no A event name/draft.
 * 3. Account A mid-setup → kill app (no Sign Out) → open app as Account B → no A event.
 * 4. Switch A ↔ B repeatedly; force-quit; reinstall → isolation holds.
 * 5. Delete Account A from Settings → Account B unchanged.
 *
 * API (Supabase SQL / client with each JWT)
 * - As A: select from solo_race_prep_cycles / training_plans / planned_sessions where profile_id = B → 0 rows.
 * - As B: same against A’s ids → 0 rows.
 *
 * Storage
 * - After sign-out, AsyncStorage must not retain unscoped `@pacemate/onboarding_*` keys.
 * - User drafts live only under `@pacemate/...:${userId}`.
 */
export const DATA_ISOLATION_REGRESSION = true;

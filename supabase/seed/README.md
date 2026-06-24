# Development test data (manual only)

These scripts seed **real Supabase records** for local/staging backend testing. They never run from the mobile app and must not be used in production.

## Prerequisites

1. Apply the solo backend migration: [`../migrations/20250621000000_solo_backend.sql`](../migrations/20250621000000_solo_backend.sql)
2. Create two test users in **Supabase Dashboard → Authentication → Users** (or CLI):

```bash
# Example using Supabase CLI (dev project only)
supabase auth admin create-user --email dev-a@example.com --password '<strong-password>'
supabase auth admin create-user --email dev-b@example.com --password '<strong-password>'
```

3. Copy each user's UUID from the Auth dashboard.

## Running seeds

1. Open **SQL Editor** on your **dev** Supabase project.
2. Set variables at the top of each script (replace placeholder UUIDs).
3. Run scripts **in order**:
   - `development_test_users.sql` — profile/preferences rows (if trigger did not run)
   - `development_test_events.sql` — solo race prep cycles
   - `development_test_plans.sql` — training profiles/plans
   - `development_test_sessions.sql` — weekly plans + planned sessions

**Never commit real passwords.** Seeds reference `auth.users.id` only.

## Two-account RLS test checklist

Use accounts **A** and **B** created above.

| # | Test | Expected |
|---|------|----------|
| 1 | A completes onboarding in app | Rows in `profiles`, `solo_race_prep_cycles`, `planned_sessions` for A |
| 2 | B signs up fresh | Empty home/strategy/activity (no seeded names) |
| 3 | A completes/skips/moves a session | Dashboard counts update from DB |
| 4 | As B, query A's `planned_sessions` via REST with B's JWT | Empty or RLS error |
| 5 | A force-quit and reopen app | Session persists |
| 6 | A signs out | No A data visible; redirected to welcome |
| 7 | A signs back in | Data restored from Supabase |
| 8 | Run seeds for A only | B still sees only B's rows |

### Optional SQL verification (SQL Editor, service role)

```sql
-- As authenticated user B (use Supabase "Run as user" or REST with B token):
SELECT * FROM planned_sessions; -- must return only B's rows or empty
```

## Rollback strategy (failed migration)

1. **Before migration:** snapshot dev DB (Dashboard backup or `pg_dump`); tag git commit pre-migration.
2. **Forward-only DDL:** migration uses `IF NOT EXISTS` and additive columns.
3. **If migration fails mid-apply:** run the commented rollback block at the bottom of `20250621000000_solo_backend.sql` (dev only).
4. **If app ships broken:** revert mobile commit; keep DB backward-compatible.
5. **Client rollback:** internal testers may need "Clear app data" once after upgrade (old AsyncStorage demo blob).
6. **RLS too strict:** add temporary dev-only debug policy — never in production.

## What seeds do NOT include

- Passwords or auth credentials
- Crew sharing, race partners, or accountability (Phase 2)
- Automatic execution from npm scripts or the mobile app

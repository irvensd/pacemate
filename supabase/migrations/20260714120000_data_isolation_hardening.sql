-- Data isolation: FK deletes, active-cycle ownership, tighter write checks, account delete RPC

-- 1) Allow profile delete when user created teams/invites/pairs
ALTER TABLE teams
  DROP CONSTRAINT IF EXISTS teams_created_by_fkey;
ALTER TABLE teams
  ADD CONSTRAINT teams_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE crew_invites
  DROP CONSTRAINT IF EXISTS crew_invites_created_by_fkey;
ALTER TABLE crew_invites
  ADD CONSTRAINT crew_invites_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE race_partner_pairs
  DROP CONSTRAINT IF EXISTS race_partner_pairs_athlete_one_profile_id_fkey;
ALTER TABLE race_partner_pairs
  DROP CONSTRAINT IF EXISTS race_partner_pairs_athlete_two_profile_id_fkey;
ALTER TABLE race_partner_pairs
  ADD CONSTRAINT race_partner_pairs_athlete_one_profile_id_fkey
  FOREIGN KEY (athlete_one_profile_id) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE race_partner_pairs
  ADD CONSTRAINT race_partner_pairs_athlete_two_profile_id_fkey
  FOREIGN KEY (athlete_two_profile_id) REFERENCES profiles(id) ON DELETE SET NULL;

-- 2) Active cycle must belong to the same profile
CREATE OR REPLACE FUNCTION enforce_active_cycle_ownership()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.active_solo_race_prep_cycle_id IS NULL THEN
    RETURN NEW;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM solo_race_prep_cycles c
    WHERE c.id = NEW.active_solo_race_prep_cycle_id
      AND c.profile_id = NEW.profile_id
  ) THEN
    RAISE EXCEPTION 'active_solo_race_prep_cycle_id must belong to the same profile';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_active_cycle_ownership ON user_preferences;
CREATE TRIGGER trg_enforce_active_cycle_ownership
  BEFORE INSERT OR UPDATE OF active_solo_race_prep_cycle_id ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION enforce_active_cycle_ownership();

-- 3) Harden team-scoped writes: cannot attach rows to a foreign team
DROP POLICY IF EXISTS "Users can manage own workouts" ON workouts;
CREATE POLICY "Users can manage own workouts" ON workouts FOR ALL
  USING (auth.uid() = profile_id)
  WITH CHECK (
    auth.uid() = profile_id
    AND (team_id IS NULL OR is_team_member(team_id))
  );

DROP POLICY IF EXISTS "Users can manage own commitments" ON weekly_commitments;
CREATE POLICY "Users can manage own commitments" ON weekly_commitments FOR ALL
  USING (auth.uid() = profile_id)
  WITH CHECK (
    auth.uid() = profile_id
    AND (team_id IS NULL OR is_team_member(team_id))
  );

DROP POLICY IF EXISTS "Users manage own weekly plans" ON weekly_plans;
CREATE POLICY "Users manage own weekly plans" ON weekly_plans FOR ALL
  USING (auth.uid() = profile_id)
  WITH CHECK (
    auth.uid() = profile_id
    AND (crew_id IS NULL OR is_team_member(crew_id))
  );

-- 4) Reactions/comments only on visible activities
DROP POLICY IF EXISTS "Users can manage own reactions" ON reactions;
CREATE POLICY "Users can manage own reactions" ON reactions FOR ALL
  USING (auth.uid() = profile_id)
  WITH CHECK (
    auth.uid() = profile_id
    AND EXISTS (
      SELECT 1 FROM activity_feed a
      WHERE a.id = activity_id
        AND (
          a.profile_id = auth.uid()
          OR (a.team_id IS NOT NULL AND is_team_member(a.team_id))
        )
    )
  );

DROP POLICY IF EXISTS "Users can manage own comments" ON comments;
CREATE POLICY "Users can manage own comments" ON comments FOR ALL
  USING (auth.uid() = profile_id)
  WITH CHECK (
    auth.uid() = profile_id
    AND EXISTS (
      SELECT 1 FROM activity_feed a
      WHERE a.id = activity_id
        AND (
          a.profile_id = auth.uid()
          OR (a.team_id IS NOT NULL AND is_team_member(a.team_id))
        )
    )
  );

-- 5) Lock search_path on SECURITY DEFINER helpers when present
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'is_team_member'
  ) THEN
    EXECUTE 'ALTER FUNCTION public.is_team_member(uuid) SET search_path = public';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'handle_new_user'
  ) THEN
    EXECUTE 'ALTER FUNCTION public.handle_new_user() SET search_path = public';
  END IF;
END $$;

-- 6) Account self-delete (auth.users cascade → profiles when FKs allow)
CREATE OR REPLACE FUNCTION delete_own_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION delete_own_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION delete_own_account() TO authenticated;

-- Who can see and change a team, tightened.
--
-- Adding yourself to a team was allowed whatever role you gave yourself, so
-- anybody with a team's id could make themselves its admin. Joining is
-- `join_team`'s job, which only ever makes a viewer. The one person who can
-- write their own membership is whoever owns the team, as
-- `create_team_with_admin` makes the team and then their place in it.
--
-- `profiles.username` is an email address, and everybody signed in could read
-- everybody's. Now it's yourself and the people you share a team with.
--
-- Each table also has one policy for each thing that can be done to it, and
-- asks who's asking once for each query instead of once for each row.

-- 1. The helpers.

/** Whether whoever's asking owns a team. DEFINER, as an owner can't see their team until they're in it. */
CREATE FUNCTION public.owns_team(team_uuid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teams WHERE id = team_uuid AND created_by = (SELECT auth.uid())
  );
$$;

/** Whether whoever's asking is in a team with somebody. DEFINER, or reading profiles would go round in circles. */
CREATE FUNCTION public.shares_a_team_with(person uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.team_members mine
    JOIN public.team_members theirs USING (team_id)
    WHERE mine.user_id = (SELECT auth.uid()) AND theirs.user_id = person
  );
$$;

/**
 * Whose account an email address is, for an admin inviting them. It takes the
 * whole address and answers only an admin of the team, so it can't be used to
 * list people.
 */
CREATE FUNCTION public.person_to_invite(team_uuid uuid, email text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT id FROM public.profiles
  WHERE username = email AND public.is_team_admin(team_uuid);
$$;

REVOKE ALL ON FUNCTION public.owns_team(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.shares_a_team_with(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.person_to_invite(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owns_team(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.shares_a_team_with(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.person_to_invite(uuid, text) TO authenticated;

-- 2. Team members.

DROP POLICY "Team admins can add members" ON public.team_members;
DROP POLICY "Team admins can delete members" ON public.team_members;
DROP POLICY "Team admins can manage team members" ON public.team_members;
DROP POLICY "Team admins can update members" ON public.team_members;
DROP POLICY "Team members can view members" ON public.team_members;
DROP POLICY "Users can view their team memberships" ON public.team_members;

CREATE POLICY "Members see who is in their team" ON public.team_members
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.is_team_member(team_id));

CREATE POLICY "Admins add members, and an owner adds themselves" ON public.team_members
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_team_admin(team_id)
    OR (user_id = (SELECT auth.uid()) AND public.owns_team(team_id))
  );

CREATE POLICY "Admins change members" ON public.team_members
  FOR UPDATE TO authenticated
  USING (public.is_team_admin(team_id));

CREATE POLICY "Admins remove members, and anybody can leave" ON public.team_members
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.is_team_admin(team_id));

-- Both only ever asked about whoever was asking, which the other two do.
DROP FUNCTION public.is_team_admin_no_recursion(uuid, uuid);
DROP FUNCTION public.is_team_member_no_recursion(uuid, uuid);

-- 3. Teams.

DROP POLICY "Anyone signed in can view the demo team" ON public.teams;
DROP POLICY "Team members can view their teams" ON public.teams;
DROP POLICY "Team admins can delete teams" ON public.teams;
DROP POLICY "Team creators can delete their teams" ON public.teams;
DROP POLICY "Team creators can insert teams" ON public.teams;
DROP POLICY "Team creators can update their teams" ON public.teams;

CREATE POLICY "Members see their teams, and everybody the demo" ON public.teams
  FOR SELECT TO authenticated
  USING (is_demo OR public.is_team_member(id));

CREATE POLICY "Anybody can start a team of their own" ON public.teams
  FOR INSERT TO authenticated
  WITH CHECK (created_by = (SELECT auth.uid()) AND NOT is_demo);

CREATE POLICY "Owners change their teams" ON public.teams
  FOR UPDATE TO authenticated
  USING (created_by = (SELECT auth.uid()))
  WITH CHECK (created_by = (SELECT auth.uid()) AND NOT is_demo);

CREATE POLICY "Owners and admins delete teams" ON public.teams
  FOR DELETE TO authenticated
  USING (created_by = (SELECT auth.uid()) OR public.is_team_admin(id));

-- 4. Matches, players and seasons, which all work the same way.

DROP POLICY "Anyone signed in can view demo matches" ON public.matches;
DROP POLICY "Team admins can manage matches" ON public.matches;
DROP POLICY "Team members can view matches" ON public.matches;
DROP POLICY "Anyone signed in can view demo players" ON public.players;
DROP POLICY "Team admins can manage players" ON public.players;
DROP POLICY "Team members can view players" ON public.players;
DROP POLICY "Anyone signed in can view demo seasons" ON public.seasons;
DROP POLICY "Team admins can manage seasons" ON public.seasons;
DROP POLICY "Team members can view seasons" ON public.seasons;

CREATE POLICY "Members see matches, and everybody the demo's" ON public.matches
  FOR SELECT TO authenticated
  USING (public.is_team_member(team_id) OR public.is_demo_team(team_id));
CREATE POLICY "Admins add matches" ON public.matches
  FOR INSERT TO authenticated WITH CHECK (public.is_team_admin(team_id));
CREATE POLICY "Admins change matches" ON public.matches
  FOR UPDATE TO authenticated USING (public.is_team_admin(team_id));
CREATE POLICY "Admins delete matches" ON public.matches
  FOR DELETE TO authenticated USING (public.is_team_admin(team_id));

CREATE POLICY "Members see players, and everybody the demo's" ON public.players
  FOR SELECT TO authenticated
  USING (public.is_team_member(team_id) OR public.is_demo_team(team_id));
CREATE POLICY "Admins add players" ON public.players
  FOR INSERT TO authenticated WITH CHECK (public.is_team_admin(team_id));
CREATE POLICY "Admins change players" ON public.players
  FOR UPDATE TO authenticated USING (public.is_team_admin(team_id));
CREATE POLICY "Admins delete players" ON public.players
  FOR DELETE TO authenticated USING (public.is_team_admin(team_id));

CREATE POLICY "Members see seasons, and everybody the demo's" ON public.seasons
  FOR SELECT TO authenticated
  USING (public.is_team_member(team_id) OR public.is_demo_team(team_id));
CREATE POLICY "Admins add seasons" ON public.seasons
  FOR INSERT TO authenticated WITH CHECK (public.is_team_admin(team_id));
CREATE POLICY "Admins change seasons" ON public.seasons
  FOR UPDATE TO authenticated USING (public.is_team_admin(team_id));
CREATE POLICY "Admins delete seasons" ON public.seasons
  FOR DELETE TO authenticated USING (public.is_team_admin(team_id));

-- 5. Profiles and settings.

DROP POLICY "Users can view all profiles" ON public.profiles;
DROP POLICY "Users can update their own profile" ON public.profiles;

CREATE POLICY "People see themselves and their teammates" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR public.shares_a_team_with(id));
CREATE POLICY "People change their own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (id = (SELECT auth.uid()));

ALTER POLICY "Users read their own settings" ON public.user_settings
  USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Users update their own settings" ON public.user_settings
  USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Users write their own settings" ON public.user_settings
  WITH CHECK (user_id = (SELECT auth.uid()));

-- 6. Nobody signed out has any business with a table or a function here. No
-- policy lets them see a row, and this is the second lock on the same door.

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon;

-- A trigger runs its function without asking, so nobody needs to call it.
REVOKE EXECUTE ON FUNCTION public.sync_match_outcome() FROM authenticated;

-- 7. Both are looked up by, and deleting a season or an account checks them.

CREATE INDEX idx_matches_season_id ON public.matches (season_id);
CREATE INDEX idx_teams_created_by ON public.teams (created_by);

-- 8. A profile for each new account. The hosted project has this already, but
-- no migration said so, as it's on a table that belongs to Supabase, and a
-- database built from these files came out without it.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'on_auth_user_created' AND tgrelid = 'auth.users'::regclass
  ) THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END;
$$;

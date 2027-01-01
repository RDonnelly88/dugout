"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import Dashboard from "@/components/dashboard/Dashboard";
import PageLoading from "@/components/PageLoading";
import CreateFirstTeam from "@/components/team/CreateFirstTeam";
import SelectTeam from "@/components/team/SelectTeam";
import { useTeam } from "@/contexts/TeamContext";

// Main home component
const Home = () => {
  const { userTeams, currentTeam, loading } = useTeam();
  const queryClient = useQueryClient();
  const teamId = currentTeam?.id;

  // Force refresh data when team changes
  useEffect(() => {
    if (teamId) {
      // Invalidate all relevant query keys when team changes
      void queryClient.invalidateQueries({ queryKey: ["matches"] });
      void queryClient.invalidateQueries({ queryKey: ["currentSeason"] });
      void queryClient.invalidateQueries({ queryKey: ["seasonPlayerStats"] });
      void queryClient.invalidateQueries({ queryKey: ["seasons"] });
    }
  }, [teamId, queryClient]);

  // Nobody has no teams until the teams have been looked for. Deciding on an
  // empty list while the request is still out told every returning member on
  // every sign-in to create their first team, for as long as the fetch took.
  if (loading) {
    return <PageLoading rows={4} label="Loading your teams" />;
  }

  // If user has no teams, show create team UI
  if (userTeams.length === 0) {
    return <CreateFirstTeam />;
  }

  // If user has teams but none selected, show select team UI
  if (!currentTeam) {
    return <SelectTeam />;
  }

  return <Dashboard />;
};

export default Home;

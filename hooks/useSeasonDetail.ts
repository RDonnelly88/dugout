import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";

import type { SeasonValues } from "@/components/seasons/SeasonForm";
import { useTeam } from "@/contexts/TeamContext";
import { useToast } from "@/hooks/use-toast";
import {
  getSeason,
  getSeasons,
  getSeasonPlayerStats,
  getMatches,
  updateSeason,
  deleteSeason,
} from "@/lib/db";

export const useSeasonDetail = () => {
  const { currentTeam } = useTeam();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Get current season data
  const { data: season, isLoading: isLoadingSeason } = useQuery({
    queryKey: ["seasons", id],
    queryFn: () => getSeason(id),
    enabled: !!id,
  });

  // Get all seasons for the selector
  const { data: seasons = [] } = useQuery({
    queryKey: ["seasons", currentTeam?.id],
    queryFn: getSeasons,
  });

  // Get player stats for this season
  const { data: playerStats = [], isLoading: isLoadingStats } = useQuery({
    queryKey: ["seasonPlayerStats", id],
    queryFn: () => getSeasonPlayerStats(id),
    enabled: !!id,
    staleTime: 0, // Don't cache results to ensure fresh data
    refetchOnWindowFocus: true, // Refetch when window gets focus
  });

  // Get matches for this season
  const { data: allMatches = [], isLoading: isLoadingMatches } = useQuery({
    queryKey: ["matches", currentTeam?.id],
    queryFn: getMatches,
    staleTime: 0, // Don't cache results
  });

  // Filter matches for this season
  const seasonMatches = allMatches.filter((match) => match.seasonId === id);

  // Update season mutation
  const updateSeasonMutation = useMutation({
    mutationFn: (data: { id: string; updates: Parameters<typeof updateSeason>[1] }) =>
      updateSeason(data.id, data.updates),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["seasons"] });
      toast({
        title: "Season updated",
        description: "The season has been updated successfully.",
      });
      setIsEditing(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update the season. Please try again.",
        variant: "destructive",
      });
      console.error("Error updating season:", error);
    },
  });

  // Delete season mutation
  const deleteSeasonMutation = useMutation({
    mutationFn: (id: string) => deleteSeason(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["seasons"] });
      toast({
        title: "Season deleted",
        description: "The season has been deleted successfully.",
      });
      router.push("/seasons");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete the season. Please try again.",
        variant: "destructive",
      });
      console.error("Error deleting season:", error);
    },
  });

  const handleUpdateSeason = (values: SeasonValues) => {
    if (!season) return;

    updateSeasonMutation.mutate({
      id: season.id,
      updates: {
        name: values.name,
        startDate: values.startDate.toISOString(),
        endDate: values.endDate ? values.endDate.toISOString() : null,
        isCurrent: values.isCurrent,
        isFinished: values.isFinished,
      },
    });
  };

  const handleDeleteSeason = () => {
    if (!season) return;

    deleteSeasonMutation.mutate(season.id);
  };

  // Force a refetch of player stats when the component mounts
  useEffect(() => {
    if (id) {
      void queryClient.invalidateQueries({ queryKey: ["seasonPlayerStats", id] });
    }
  }, [id, queryClient]);

  return {
    id,
    season,
    seasons,
    playerStats,
    seasonMatches,
    isLoadingSeason,
    isLoadingStats,
    isLoadingMatches,
    isEditing,
    setIsEditing,
    isDeleting,
    setIsDeleting,
    updateSeasonMutation,
    deleteSeasonMutation,
    handleUpdateSeason,
    handleDeleteSeason,
    router,
  };
};

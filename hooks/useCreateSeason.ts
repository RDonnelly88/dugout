import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import type { SeasonValues } from "@/components/seasons/SeasonForm";
import { useTeam } from "@/contexts/TeamContext";
import { useToast } from "@/hooks/use-toast";
import { addSeason } from "@/lib/db";

export const useCreateSeason = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { currentTeam } = useTeam();

  const createSeasonMutation = useMutation({
    mutationFn: (seasonData: Parameters<typeof addSeason>[0]) => addSeason(seasonData),
    onSuccess: (data) => {
      // Force invalidate all team-specific queries to ensure data is refreshed
      if (currentTeam) {
        void queryClient.invalidateQueries({ queryKey: ["seasons"] });
        void queryClient.invalidateQueries({ queryKey: ["currentSeason"] });
      }

      toast({
        title: "Season created",
        description: "The season has been created successfully.",
      });

      // Navigate to the newly created season
      router.push(`/seasons/${data.id}`);
    },
    onError: (error) => {
      console.error("Error creating season:", error);
      toast({
        title: "Error",
        description: "Failed to create the season. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (values: SeasonValues) => {
    if (!currentTeam) {
      toast({
        title: "No team selected",
        description: "You must select a team before creating a season.",
        variant: "destructive",
      });
      return;
    }

    createSeasonMutation.mutate({
      name: values.name,
      startDate: values.startDate.toISOString(),
      endDate: values.endDate ? values.endDate.toISOString() : null,
      isCurrent: values.isCurrent,
      isFinished: false,
      teamId: currentTeam.id,
    });
  };

  return {
    createSeasonMutation,
    handleSubmit,
  };
};

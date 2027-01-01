import { Check, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTeam } from "@/contexts/TeamContext";
import { useToast } from "@/hooks/use-toast";

const TeamSwitcher = ({ variant = "default" }: { variant?: "default" | "minimal" | "card" }) => {
  const { currentTeam, userTeams, switchTeam } = useTeam();
  const { toast } = useToast();

  const handleTeamChange = (teamId: string) => {
    if (teamId === currentTeam?.id) return;

    switchTeam(teamId);
    toast({
      title: "Team switched",
      description: `You are now managing ${userTeams.find((t) => t.id === teamId)?.name || "your new team"}`,
    });
  };

  if (userTeams.length <= 1) {
    return variant === "minimal" ? (
      <div className="flex items-center">
        <Users className="mr-2 h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">{currentTeam?.name || "No team"}</span>
      </div>
    ) : null;
  }

  if (variant === "minimal") {
    return (
      <Select value={currentTeam?.id || ""} onValueChange={handleTeamChange}>
        <SelectTrigger
          aria-label="Team"
          className="h-8 border-0 bg-transparent p-0 text-sm font-medium transition-all hover:bg-surface-2 hover:px-2"
        >
          <div className="flex items-center">
            <Users className="mr-2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Select a team" />
          </div>
        </SelectTrigger>
        <SelectContent className="border-border bg-surface-2">
          {userTeams.map((team) => (
            <SelectItem key={team.id} value={team.id} className="hover:bg-surface-2">
              <div className="flex w-full items-center justify-between">
                <span>{team.name}</span>
                {currentTeam?.id === team.id && <Check className="ml-2 h-4 w-4 text-primary" />}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (variant === "card") {
    return (
      <Card className="border-border bg-surface">
        <CardHeader>
          <CardTitle>Current Team</CardTitle>
          <CardDescription>You are currently managing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="px-3 py-1 text-base">
              <Users className="mr-2 h-4 w-4" />
              {currentTeam?.name || "No team selected"}
            </Badge>
            <Select value={currentTeam?.id || ""} onValueChange={handleTeamChange}>
              <SelectTrigger aria-label="Team" className="w-40 border-border bg-surface-2">
                <SelectValue placeholder="Switch team" />
              </SelectTrigger>
              <SelectContent className="border-border bg-surface-2">
                {userTeams.map((team) => (
                  <SelectItem key={team.id} value={team.id} className="hover:bg-surface-2">
                    <div className="flex w-full items-center justify-between">
                      <span>{team.name}</span>
                      {currentTeam?.id === team.id && (
                        <Check className="ml-2 h-4 w-4 text-primary" />
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default variant
  return (
    <Card className="border-border bg-surface">
      <CardHeader>
        <CardTitle>Switch Team</CardTitle>
        <CardDescription>Change which team you're managing</CardDescription>
      </CardHeader>
      <CardContent>
        <Select value={currentTeam?.id || ""} onValueChange={handleTeamChange}>
          <SelectTrigger aria-label="Team" className="w-full border-border bg-surface-2">
            <SelectValue placeholder="Select a team" />
          </SelectTrigger>
          <SelectContent className="border-border bg-surface-2">
            {userTeams.map((team) => (
              <SelectItem key={team.id} value={team.id} className="hover:bg-surface-2">
                <div className="flex w-full items-center justify-between">
                  <span>{team.name}</span>
                  {currentTeam?.id === team.id && <Check className="ml-2 h-4 w-4 text-primary" />}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  );
};

export default TeamSwitcher;

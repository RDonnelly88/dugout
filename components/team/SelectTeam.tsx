import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTeam } from "@/contexts/TeamContext";

const SelectTeam = () => {
  const { userTeams, switchTeam } = useTeam();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
      <Card className="w-full max-w-md border-border bg-surface">
        <CardHeader>
          <CardTitle>Select a Team</CardTitle>
          <CardDescription>Choose a team to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {userTeams.map((team) => (
              <Button
                key={team.id}
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() => switchTeam(team.id)}
              >
                {team.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SelectTeam;

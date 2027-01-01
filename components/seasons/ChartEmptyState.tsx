import { Users } from "lucide-react";
import React from "react";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

interface ChartEmptyStateProps {
  seasonName?: string;
}

const ChartEmptyState: React.FC<ChartEmptyStateProps> = ({ seasonName }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Position after each match</CardTitle>
        <CardDescription>
          {seasonName ? `Player position changes in ${seasonName}` : "Player position changes"}
        </CardDescription>
      </CardHeader>
      <CardContent className="py-10 text-center sm:py-10">
        <Users className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
        <p className="text-muted-foreground">Not enough matches played to track positions.</p>
      </CardContent>
    </Card>
  );
};

export default ChartEmptyState;

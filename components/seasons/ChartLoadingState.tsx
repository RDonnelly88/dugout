import React from "react";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

interface ChartLoadingStateProps {
  seasonName?: string;
}

const ChartLoadingState: React.FC<ChartLoadingStateProps> = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Position after each match</CardTitle>
        <CardDescription>Loading position history...</CardDescription>
      </CardHeader>
      <CardContent className="flex h-80 items-center justify-center">
        <div className="h-48 w-full animate-pulse rounded bg-surface-2"></div>
      </CardContent>
    </Card>
  );
};

export default ChartLoadingState;

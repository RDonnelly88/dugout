import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import React from "react";

import { Button } from "@/components/ui/button";

interface MatchNotFoundProps {
  onBack: () => void;
}

const MatchNotFound = ({ onBack }: MatchNotFoundProps) => {
  return (
    <div className="page-container">
      <div className="mb-6 flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back
        </Button>
      </div>
      <div className="rounded-lg bg-muted/30 py-12 text-center">
        <h2 className="mb-2 text-xl font-semibold">Match Not Found</h2>
        <p className="mb-4 text-muted-foreground">
          The match you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild>
          <Link href="/matches">View All Matches</Link>
        </Button>
      </div>
    </div>
  );
};

export default MatchNotFound;

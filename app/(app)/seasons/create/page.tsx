"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

import SeasonForm from "@/components/seasons/SeasonForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useCreateSeason } from "@/hooks/useCreateSeason";
import { usePermission } from "@/lib/permission-utils";

const CreateSeason = () => {
  const { canManage, ready } = usePermission();
  const router = useRouter();
  const { toast } = useToast();
  const { createSeasonMutation, handleSubmit } = useCreateSeason();

  useEffect(() => {
    // Nothing is known until the team has loaded, and "unknown" is not
    // "not allowed".
    if (!ready) return;
    if (!canManage()) {
      toast({
        title: "Team required",
        description: "You need to create or select a team before creating seasons",
        variant: "destructive",
      });
      router.push("/");
    }
  }, [ready, canManage, router, toast]);

  return (
    <div className="page-container animate-slide-up">
      <div className="mb-6 flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/seasons">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Seasons
          </Link>
        </Button>
      </div>

      <Card className="mx-auto max-w-md">
        <CardHeader>
          <h1 className="section-title">Create Season</h1>
          <CardDescription>
            Create a new season to organize your matches and track player statistics.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SeasonForm onSubmit={handleSubmit} isSubmitting={createSeasonMutation.isPending} />
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateSeason;

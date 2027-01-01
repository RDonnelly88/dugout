"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

import PlayerEditForm, { type PlayerFormValues } from "@/components/players/PlayerEditForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { usePlayerMutation } from "@/hooks/usePlayerMutation";
import { getPlayer } from "@/lib/db";
import { usePermission } from "@/lib/permission-utils";

const AddEditPlayer = () => {
  const { canManage, ready } = usePermission();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // Nothing is known until the team has loaded, and "unknown" is not
    // "not allowed".
    if (!ready) return;
    if (!canManage()) {
      toast({
        title: "Team required",
        description: "You need to create or select a team before adding players",
        variant: "destructive",
      });
      router.push("/");
    }
  }, [ready, canManage, router, toast]);

  const { id } = useParams<{ id: string }>();
  const isAddMode = !id;
  const { addPlayerMutation, updatePlayerMutation } = usePlayerMutation();

  const { data: player, isLoading } = useQuery({
    queryKey: ["player", id],
    queryFn: () => getPlayer(id),
    enabled: !isAddMode && !!id,
  });

  const [initialValues, setInitialValues] = useState<PlayerFormValues | null>(null);

  useEffect(() => {
    if (player) {
      setInitialValues({
        name: player.name,
        imageUrl: player.imageUrl || player.image,
        isActive: player.isActive ?? true,
      });
    }
  }, [player]);

  const onSubmit = (values: PlayerFormValues) => {
    if (isAddMode) {
      addPlayerMutation.mutate(values);
    } else {
      updatePlayerMutation.mutate({ id, updates: values });
    }
  };

  if (!isAddMode && isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="page-container animate-slide-up">
      <div className="mb-6 flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/players">
            <ArrowLeft className="mr-1 h-4 w-4" />
            The squad
          </Link>
        </Button>
      </div>

      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <h1 className="section-title">{isAddMode ? "Add a player" : "Edit player"}</h1>
          <CardDescription>
            {isAddMode
              ? "Somebody new to the squad."
              : "Their name, face, and whether they are playing at the moment."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(initialValues || isAddMode) && (
            <PlayerEditForm
              initialValues={
                initialValues || {
                  name: "",
                  imageUrl: null,
                  isActive: true,
                }
              }
              onSubmit={onSubmit}
              isSubmitting={addPlayerMutation.isPending || updatePlayerMutation.isPending}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AddEditPlayer;

"use client";

import { RotateCw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

/**
 * Catches anything that throws while rendering a route. The `error` object is
 * stripped of its message in production, so the digest is the only handle on
 * which failure this was — surface it rather than a bare "something went wrong".
 */
export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="glass-card w-full max-w-md rounded-xl p-8 text-center">
        <h1 className="mb-2 page-title">Something went wrong</h1>
        <p className="mb-6 text-muted-foreground">
          That page failed to load. Trying again often clears it.
        </p>
        {error.digest && (
          <p className="mb-6 font-mono text-xs text-muted-foreground">{error.digest}</p>
        )}
        <Button onClick={retry} className="w-full">
          <RotateCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
      </div>
    </div>
  );
}

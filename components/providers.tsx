"use client";

import type { User } from "@supabase/supabase-js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { useState } from "react";

import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/AuthContext";
import { TeamProvider } from "@/contexts/TeamContext";

/**
 * The client-side provider stack, mounted once in the root layout.
 *
 * The QueryClient is created in state rather than at module scope: a module
 * singleton is shared across every request on the server, which would leak one
 * user's cached rows into another's render.
 */
export function Providers({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: User | null;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialUser={initialUser}>
        <TeamProvider>
          {/* Everything that moves asks here whether it should */}
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
          <Toaster />
        </TeamProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

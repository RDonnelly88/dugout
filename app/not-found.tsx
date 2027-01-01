"use client";

import { ArrowLeft, Home } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

const NotFound = () => {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", pathname);
  }, [pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background to-muted/50 p-4">
      <div className="glass-card mx-auto max-w-md animate-fade-in rounded-xl p-8 text-center shadow-lg">
        <h1 className="mb-2 text-6xl font-bold text-accent">404</h1>
        <p className="mb-6 text-xl text-muted-foreground">Oops! This page has gone missing.</p>

        <div className="space-y-2">
          <Button onClick={() => router.back()} variant="outline" className="w-full">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>

          <Button onClick={() => router.push("/")} className="w-full">
            <Home className="mr-2 h-4 w-4" />
            Return to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

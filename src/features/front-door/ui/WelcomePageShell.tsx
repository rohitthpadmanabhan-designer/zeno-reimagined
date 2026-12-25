"use client";

import { Suspense } from "react";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import { Spinner } from "@/src/shared/ui/coss/spinner";

function Loading() {
  return (
    <div className="flex min-h-screen justify-center bg-background py-24">
      <Spinner className="size-8" />
    </div>
  );
}

/**
 * /welcome's shell: a spinner until
 * useAuthGuard allows the page, then the content inside Suspense, which
 * useSearchParams needs for the static build.
 */
export function WelcomePageShell({ children }: { children: React.ReactNode }) {
  const isReady = useAuthGuard();

  if (!isReady) return <Loading />;

  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}

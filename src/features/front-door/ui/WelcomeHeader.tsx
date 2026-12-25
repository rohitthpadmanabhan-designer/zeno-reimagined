"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useRouter } from "@/src/shared/lib/router";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";

/**
 * The header row of /welcome: the Horizon name (an h2: the page's h1 is the
 * greeting below), the PREVIEW badge, and "Go back" to the landing page.
 */
export function WelcomeHeader() {
  const router = useRouter();
  return (
    <div className="mb-12 flex justify-between">
      <div className="flex items-center gap-2">
        <h2 className="m-0 text-base font-semibold text-primary">
          Global Nature Watch <span className="font-normal">Horizon</span>
        </h2>
        <Badge className="bg-[var(--zeno-primary-800)] px-1.5 py-0.5 text-[10px] tracking-wider text-white">
          PREVIEW
        </Badge>
      </div>
      <Button variant="ghost" onClick={() => router.push("/")}>
        <ArrowLeftIcon />
        Go back
      </Button>
    </div>
  );
}

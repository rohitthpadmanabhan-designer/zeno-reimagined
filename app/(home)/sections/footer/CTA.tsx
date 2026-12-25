import { Link } from "@/src/shared/lib/router";
import { CaretRightIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";

const LANDING_PAGE_VERSION = import.meta.env.NEXT_PUBLIC_LANDING_PAGE_VERSION;

export default function CTASection() {
  return (
    <section className="border-b border-border py-10 pb-10 md:py-24 md:pb-28">
      {LANDING_PAGE_VERSION !== "closed" && (
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 rounded-md bg-muted px-5 py-4 md:flex-row md:items-center md:bg-[var(--zeno-secondary-200)]">
            <div className="flex flex-col gap-2">
              <p className="text-base font-semibold">
                How will you use monitoring intelligence?{" "}
              </p>
              <p className="text-sm text-muted-foreground">
                Join the future of ecosystem monitoring and help us shape what
                comes next.
              </p>
            </div>
            <Button
              render={
                <Link href="/app">
                  {LANDING_PAGE_VERSION === "public"
                    ? "Explore the preview"
                    : "Try the preview"}
                  <CaretRightIcon weight="bold" />
                </Link>
              }
              className="rounded-lg"
            />
          </div>
        </div>
      )}
    </section>
  );
}

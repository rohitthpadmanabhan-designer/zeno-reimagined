import { useState } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Sheet,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/src/shared/ui/coss/sheet";
import { cn } from "@/src/shared/lib/cn";
import { Link } from "@/src/shared/lib/router";

const LANDING_PAGE_VERSION = import.meta.env.NEXT_PUBLIC_LANDING_PAGE_VERSION;

const renderNavItems = (
  isMobile: boolean,
  showSectionLinks: boolean,
  setNavOpen?: (open: boolean) => void | undefined
): React.ReactElement | null => {
  return (
    <div
      className={cn(
        "group/nav flex rounded-lg",
        isMobile
          ? "w-full flex-col gap-4 [&_a]:w-full [&_a]:justify-start"
          : "flex-row items-center gap-1 lg:gap-2"
      )}
    >
      {showSectionLinks && (
        <>
          <Button
            variant="ghost"
            size={isMobile ? "default" : "sm"}
            className="text-[var(--zeno-neutral-50)] hover:bg-white/10 hover:text-white group-hover/nav:[&:not(:hover)]:opacity-50"
            render={<Link href="#use-cases" />}
            onClick={() => setNavOpen && setNavOpen(false)}
          >
            Use cases
          </Button>
          <Button
            variant="ghost"
            size={isMobile ? "default" : "sm"}
            className="text-[var(--zeno-neutral-50)] hover:bg-white/10 hover:text-white group-hover/nav:[&:not(:hover)]:opacity-50"
            render={<Link href="#technology" />}
            onClick={() => setNavOpen && setNavOpen(false)}
          >
            Technology
          </Button>
          <Button
            variant="ghost"
            size={isMobile ? "default" : "sm"}
            className="text-[var(--zeno-neutral-50)] hover:bg-white/10 hover:text-white group-hover/nav:[&:not(:hover)]:opacity-50"
            render={<Link href="#research" />}
            onClick={() => setNavOpen && setNavOpen(false)}
          >
            Research
          </Button>
          <Button
            variant="ghost"
            size={isMobile ? "default" : "sm"}
            className="text-[var(--zeno-neutral-50)] hover:bg-white/10 hover:text-white group-hover/nav:[&:not(:hover)]:opacity-50"
            render={<Link href="#about" />}
            onClick={() => setNavOpen && setNavOpen(false)}
          >
            About
          </Button>
        </>
      )}
      {LANDING_PAGE_VERSION === "closed" && (
        <Button
          variant="outline"
          size={isMobile ? "default" : "sm"}
          className="border-white bg-transparent text-white hover:bg-white/10 md:ml-1"
          render={<Link href="/app" />}
          onClick={() => setNavOpen && setNavOpen(false)}
        >
          Sign in (invite only)
        </Button>
      )}
      <Button
        variant="default"
        size={isMobile ? "default" : "sm"}
        className="md:ml-1"
        render={
          LANDING_PAGE_VERSION === "closed" ? (
            <Link
              href="https://forms.office.com/r/jmFh27TUUz"
              rel="noreferrer"
              target="_blank"
            />
          ) : (
            <Link href="/app" />
          )
        }
        onClick={
          LANDING_PAGE_VERSION === "closed"
            ? undefined
            : () => setNavOpen && setNavOpen(false)
        }
      >
        {LANDING_PAGE_VERSION === "closed"
          ? "Join waitlist"
          : "Explore the preview"}
      </Button>
    </div>
  );
};

type GlobalHeaderProps = {
  showSectionLinks?: boolean;
};

export default function GlobalHeader({
  showSectionLinks = true,
}: GlobalHeaderProps) {
  const [openNav, setNavOpen] = useState(false);
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-7xl flex-nowrap items-center justify-between px-4 py-2 pt-4 text-[var(--zeno-neutral-50)] backdrop-blur-[10px] md:flex-wrap">
      <div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:gap-4 md:divide-x md:divide-white/30">
        <h1 className="m-0 text-xl leading-tight font-semibold text-[var(--zeno-neutral-50)] lg:text-2xl">
          Global Nature Watch <span className="font-normal">Horizon</span>
        </h1>
        <p className="inline-block max-w-none text-xs leading-[1.1] md:max-w-[200px] md:pl-4">
          Turning intelligent monitoring into impact
        </p>
      </div>
      <Sheet open={openNav} onOpenChange={(open) => setNavOpen(open)}>
        <SheetTrigger
          render={<Button variant="default" className="rounded-lg md:hidden" />}
        >
          Menu
        </SheetTrigger>
        <SheetPopup
          side="right"
          className="border-none bg-[radial-gradient(circle_at_80%_80%,hsl(225deg_70%_15%)_0%,hsl(224deg_65%_11%)_50%)] text-white md:hidden"
        >
          <SheetHeader>
            <SheetTitle className="text-2xl text-[var(--zeno-neutral-50)]">
              Global Nature Watch <span className="font-normal">Horizon</span>
            </SheetTitle>
          </SheetHeader>
          <SheetPanel>
            {renderNavItems(true, showSectionLinks, setNavOpen)}
          </SheetPanel>
        </SheetPopup>
      </Sheet>
      <div className="ml-auto hidden md:flex">
        {renderNavItems(false, showSectionLinks)}
      </div>
    </header>
  );
}

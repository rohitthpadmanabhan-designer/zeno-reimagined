import FrontDoorSections from "./FrontDoorSections";
import { DEBUG_SECTIONS } from "./sections";

/** Sticky bar of in-page links to each section of this long page. */
function JumpLinks() {
  return (
    <nav
      aria-label="Page sections"
      className="sticky top-0 z-20 bg-background border-b border-border"
    >
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex gap-4 flex-wrap items-center text-sm">
          <span className="font-semibold text-muted-foreground">Jump to</span>
          {Object.values(DEBUG_SECTIONS).map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className="text-primary hover:underline"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

// Debug-only: every front-door component on one page, with mock data and no
// API/auth — for visual review offline.
export default function OnboardingDebugPage() {
  return (
    <div className="min-h-screen bg-muted/40">
      <JumpLinks />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <FrontDoorSections />
      </div>
    </div>
  );
}

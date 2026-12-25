import LclLogo from "@/src/shared/ui/LclLogo";

export default function MaintenancePage() {
  return (
    <div>
      <div className="flex h-[calc(100vh-5.5rem)] flex-col justify-around bg-[var(--zeno-neutral-200)] md:h-[calc(100vh-3.5rem)]">
        <div className="flex items-center justify-center gap-2">
          <LclLogo avatarOnly />
          <h1 className="m-0 text-2xl font-semibold text-[var(--zeno-neutral-900)]">
            Global Nature Watch
          </h1>
        </div>
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="text-4xl font-semibold text-[var(--zeno-primary-800)] md:text-6xl">
            The site is currently down for maintenance
          </h2>
          <p className="mt-2 text-2xl font-normal text-[var(--zeno-neutral-900)]">
            Sorry for any inconvenience. Please check back shortly!
          </p>
        </div>
        <div className="mb-10 flex w-full items-center justify-center overflow-hidden">
          <img
            className="max-w-full flex-1 animate-[dynamicSlideLeft_0.48s_ease-out_forwards]"
            src="/maintenance-plug.svg"
            alt="plug illustration"
            style={
              {
                "--start-x": "-0",
                "--end-x": "-80px",
              } as React.CSSProperties
            }
          />
          <img
            className="-ml-10 max-w-full flex-1 animate-[dynamicSlideRight_0.48s_ease-out_forwards]"
            src="/maintenance-plug1.svg"
            alt="plug illustration"
            style={
              {
                "--start-x": "0",
                "--end-x": "80px",
              } as React.CSSProperties
            }
          />
        </div>
      </div>
      <footer className="mt-auto flex flex-col items-center justify-center gap-4 bg-white p-4 text-sm md:flex-row md:justify-between">
        <div className="flex items-center gap-2">
          <LclLogo avatarOnly />
          <span>Global Nature Watch</span>
        </div>
        <div className="flex gap-6">
          <a
            href="https://www.wri.org/about/privacy-policy"
            className="text-muted-foreground underline"
          >
            Privacy Policy
          </a>
          <a
            href="https://help.horizon.globalnaturewatch.org/privacy-and-terms/global-nature-watch-ai-privacy-policy"
            className="text-muted-foreground underline"
          >
            AI Privacy Policy
          </a>
          <a
            href="https://www.wri.org/about/legal/general-terms-use"
            className="text-muted-foreground underline"
          >
            Terms of Use
          </a>
          <a
            href="https://help.horizon.globalnaturewatch.org/global-nature-watch-ai-terms-of-use"
            className="text-muted-foreground underline"
          >
            AI Terms of Use
          </a>
        </div>
        <p>©Global Nature Watch {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

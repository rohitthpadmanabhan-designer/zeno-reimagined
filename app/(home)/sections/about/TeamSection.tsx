export default function TeamSection() {
  return (
    <section className="border-b border-border py-14 md:py-24 md:pb-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:gap-12 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            The team behind Global Nature Watch Horizon
          </h2>
          <p className="mt-4 mb-4 text-lg text-foreground">
            Horizon is developed by Land & Carbon Lab, a research initiative
            convened by the Bezos Earth Fund and World Resources Institute, in
            collaboration with Global Nature Watch (formerly Global Forest
            Watch) and other partners shaping the future of monitoring research,
            data and analysis.
          </p>
        </div>
        <div className="mx-auto w-full max-w-3xl">
          <p className="text-center text-lg">
            Founding partners and supporters
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-10">
          <a
            href="https://www.wri.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/WRI-Logo.svg"
              alt="WRI Logo"
              className="h-16 w-32 object-contain"
            />
          </a>
          <a
            href="https://landcarbonlab.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/LCL-logo.svg"
              alt="LCL Logo"
              className="h-16 w-32 object-contain"
            />
          </a>
          <a
            href="https://www.bezosearthfund.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/BEF-logo.png"
              alt="BEF Logo"
              className="h-16 w-32 object-contain"
            />
          </a>
          <a
            href="https://www.globalnaturewatch.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/GNW_logo_4c.png"
              alt="GNW Logo"
              className="h-16 w-32 object-contain"
            />
          </a>
          <a
            href="https://developmentseed.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/developmentseed-logo.svg"
              alt="DevSeed Logo"
              className="h-16 w-32 object-contain"
            />
          </a>
          <a
            href="https://www.nicfi.no/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/nicfi-logo.png"
              alt="NICFI Logo"
              className="h-16 w-32 object-contain"
            />
          </a>
          <a
            href="https://www.google.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/google-org-logo.png"
              alt="Google.org Logo"
              className="h-16 w-32 object-contain"
            />
          </a>
        </div>
        <div className="mx-auto w-full max-w-3xl">
          <p className="mb-2 text-center text-lg">
            View the partners behind{" "}
            <a
              href="https://landcarbonlab.org/about"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Land & Carbon Lab
            </a>{" "}
            and{" "}
            <a
              href="https://www.globalforestwatch.org/about"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Global Nature Watch
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

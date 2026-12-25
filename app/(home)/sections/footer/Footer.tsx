export default function FooterSection() {
  return (
    <footer
      className="p-6 pb-0 md:p-12 md:pb-0"
      style={{
        background:
          "linear-gradient(98deg, #1D84BE -1.78%, #42A1DD 4.02%, #6ABFFF 20.15%, #C1E23E 78.8%, #E3F37F 99.99%)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:gap-16 [&>*]:px-0">
        <div className="flex flex-col items-start justify-start gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <p className="text-3xl leading-none font-semibold md:text-5xl">
              Global Nature Watch <span className="font-normal">Horizon</span>
            </p>
          </div>
        </div>
        <div className="flex flex-col items-start justify-start gap-4 pb-4 md:flex-row md:items-center md:justify-between">
          <div className="flex w-full flex-wrap items-center justify-start gap-x-4 gap-y-6 md:w-auto md:flex-[2]">
            {/* Baked in at build time; the client's year may differ. */}
            <span suppressHydrationWarning>
              {new Date().getFullYear()} Global Nature Watch
            </span>
            <a
              className="underline decoration-dotted"
              href="https://www.wri.org/about/privacy-policy?sitename=landcarbonlab.org&osanoid=5a6c3f87-bd10-4df7-80c7-375ce6a77691"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>
            <a
              className="underline decoration-dotted"
              href="https://help.horizon.globalnaturewatch.org/privacy-and-terms/global-nature-watch-ai-privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              AI Privacy Policy
            </a>
            <a
              className="underline decoration-dotted"
              href="https://www.wri.org/about/legal/general-terms-use"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms of Use
            </a>
            <a
              className="underline decoration-dotted"
              href="https://help.horizon.globalnaturewatch.org/global-nature-watch-ai-terms-of-use"
              target="_blank"
              rel="noopener noreferrer"
            >
              AI Terms of Use
            </a>
          </div>
          <div className="flex w-full flex-wrap items-center justify-start gap-x-4 gap-y-6 md:w-auto md:flex-1 md:justify-end">
            <a
              className="underline decoration-dotted"
              href="https://www.instagram.com/landcarbonlab/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
            <a
              className="underline decoration-dotted"
              href="https://www.linkedin.com/showcase/landcarbonlab/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Linkedin
            </a>
            <a
              className="underline decoration-dotted"
              href="https://x.com/landcarbonlab"
              target="_blank"
              rel="noopener noreferrer"
            >
              Twitter
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

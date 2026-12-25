import { useEffect } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { showApiError } from "@/src/shared/lib/notify/error-handler";
import useAuthStore from "../store/authStore";

const LANDING_PAGE_VERSION = import.meta.env.NEXT_PUBLIC_LANDING_PAGE_VERSION;

const textShadowClass =
  "text-[var(--zeno-neutral-50)] [text-shadow:2px_2px_5px_hsla(225,52%,11%,0.75)]";

export default function UnauthorizedPage() {
  const { isSignupOpen, fetchMetadata } = useAuthStore();

  useEffect(() => {
    fetchMetadata().catch((error) => {
      showApiError(error, {
        title: "Failed to load signup status",
        description:
          "Unable to check if signup is currently open. Please try again later.",
      });
    });
  }, [fetchMetadata]);

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[hsla(225,52%,11%,1)]">
      <div className="pointer-events-none absolute inset-x-0 -bottom-[200px] z-0 h-[70%] bg-[#0D1429]">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/landing-hero-poster.jpg"
          className="h-full w-full object-cover object-bottom"
        >
          <source src="/landing-hero-bg.webm" type="video/webm" />
          <source src="/landing-hero-bg.mp4" type="video/mp4" />
        </video>
      </div>
      <div
        className={`relative z-10 mx-auto flex max-w-2xl flex-1 flex-col gap-6 px-4 pt-8 pb-24 text-center md:pt-12 md:pb-32 xl:min-h-[45vh] ${textShadowClass}`}
      >
        <div className="mb-10 flex items-center justify-center gap-2">
          <h1 className="m-0 text-2xl font-semibold tracking-[-2.5px] md:text-4xl">
            Global Nature Watch <span className="font-normal">Horizon</span>
          </h1>
        </div>
        <h2 className="mb-0 text-3xl font-semibold md:text-5xl">
          {LANDING_PAGE_VERSION === "closed" && !isSignupOpen
            ? "Early access only"
            : LANDING_PAGE_VERSION === "public"
              ? "Access Denied"
              : "Coming soon"}
        </h2>
        {LANDING_PAGE_VERSION === "closed" && !isSignupOpen ? (
          <>
            <p className="mb-4 text-xl md:text-2xl">
              Thank you for your interest in Global Nature Watch Horizon!
            </p>
            <p className="text-xl md:text-2xl">
              Right now access is limited while we are in closed preview.
              We&apos;d love for you to be part of what&apos;s next, so join the
              waitlist to be among the first to know when the tool becomes
              available.
            </p>
          </>
        ) : LANDING_PAGE_VERSION === "public" ? (
          <p className="mx-auto max-w-xl px-3 text-xl md:text-2xl">
            We were unable to verify your access to Global Nature Watch Horizon.
            Please try signing in again or contact support if the issue
            persists.
          </p>
        ) : (
          <p className="mx-auto max-w-xl px-3 text-xl md:text-2xl">
            Thank you for creating a Global Nature Watch Horizon account. Early
            access is limited while we scale responsibly. You&apos;re on the
            waitlist, and we will email you as soon as the tool is ready.
          </p>
        )}
        <div className="flex justify-center gap-4">
          <Button
            size="lg"
            variant="default"
            className="rounded-lg"
            render={<a href="/" />}
          >
            Back to homepage
          </Button>
          {LANDING_PAGE_VERSION === "closed" && !isSignupOpen && (
            <Button
              size="lg"
              variant="default"
              className="rounded-lg"
              render={
                <a
                  href="https://forms.office.com/r/jmFh27TUUz"
                  rel="noreferrer"
                  target="_blank"
                />
              }
            >
              Join waitlist
            </Button>
          )}
        </div>
      </div>
      <footer className="relative z-10 flex h-14 w-full flex-nowrap items-center justify-between gap-8 bg-white px-4 py-8">
        <div className="flex flex-nowrap gap-2">
          <span className="tracking-[-1px]">Global Nature Watch Horizon</span>
        </div>
        <div className="hidden gap-6 text-sm md:flex">
          <a
            className="underline decoration-dotted"
            rel="noreferrer"
            target="_blank"
            href="https://www.wri.org/about/privacy-policy?sitename=landcarbonlab.org&osanoid=5a6c3f87-bd10-4df7-80c7-375ce6a77691"
          >
            Privacy Policy
          </a>
          <a
            className="underline decoration-dotted"
            rel="noreferrer"
            target="_blank"
            href="https://help.horizon.globalnaturewatch.org/legal-notices/global-nature-watch-ai-privacy-notice"
          >
            AI Privacy Policy
          </a>
          <a
            className="underline decoration-dotted"
            rel="noreferrer"
            target="_blank"
            href="https://www.wri.org/about/legal/general-terms-use"
          >
            Terms of use
          </a>
          <a
            className="underline decoration-dotted"
            rel="noreferrer"
            target="_blank"
            href="https://help.horizon.globalnaturewatch.org/global-nature-watch-ai-terms-of-use"
          >
            AI Terms of use
          </a>
        </div>
        <span className="hidden text-sm md:flex">
          © Global Nature Watch Horizon {new Date().getFullYear()}
        </span>
      </footer>
    </div>
  );
}

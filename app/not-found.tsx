import type { ReactNode } from "react";
import { WarningIcon } from "@phosphor-icons/react";
import { Link } from "@/src/shared/lib/router";
import LclLogo from "@/src/shared/ui/LclLogo";

const NOT_FOUND_MESSAGE = (
  <>
    The link you entered does not exist. Please check the link or visit our{" "}
    <Link href="/" className="text-primary underline">
      home page
    </Link>
    .
  </>
);

export default function NotFound({
  title = "Page not found",
  message = NOT_FOUND_MESSAGE,
  code = "404",
}: {
  title?: string;
  message?: ReactNode;
  // Status shown in the red box; null hides the box.
  code?: string | null;
}) {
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
            {title}
          </h2>
          <p className="mt-2 text-2xl font-normal text-[var(--zeno-neutral-900)]">
            {message}
          </p>
        </div>
        {code && (
          <div className="mx-auto mb-10 w-full max-w-md rounded-2xl bg-red-100 p-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex gap-2">
              <div className="h-4 w-4 rounded-full bg-red-200" />
              <div className="h-4 w-4 rounded-full bg-red-200" />
              <div className="h-4 w-4 rounded-full bg-red-200" />
            </div>
            <div className="mx-auto flex items-center justify-center gap-4 px-16 py-20 text-red-700">
              <WarningIcon size={64} weight="fill" />
              <span className="m-0 text-7xl font-normal text-current">
                {code}
              </span>
            </div>
          </div>
        )}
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

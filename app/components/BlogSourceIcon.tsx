import LclLogo from "@/src/shared/ui/LclLogo";
import {
  blogSourceBranding,
  type BlogSource,
} from "@/app/lib/blog-source-branding";

interface BlogSourceIconProps {
  source: BlogSource;
  size?: number;
  /** Use the full wordmark asset instead of the compact avatar glyph. */
  wordmark?: boolean;
}

export function BlogSourceIcon({
  source,
  size = 12,
  wordmark = false,
}: BlogSourceIconProps) {
  const branding = blogSourceBranding(source);

  if (source === "other") {
    const square = Math.round(size * 0.83);
    return (
      <div
        className="shrink-0 rounded-[2px] bg-neutral-400"
        style={{ width: `${square}px`, height: `${square}px` }}
      />
    );
  }

  if (branding.useLclLogo) {
    return wordmark ? (
      <LclLogo width={size} />
    ) : (
      <LclLogo height={size} avatarOnly />
    );
  }

  return (
    <img
      src={branding.favicon}
      alt=""
      className="object-contain"
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
}

import type { ReactNode } from "react";
import { cn } from "@/src/shared/lib/cn";

type SectionEyebrowProps = {
  eyebrow: string;
  heading: ReactNode;
  tone?: "light" | "dark";
  myClassName?: string;
};

const toneStyles = {
  light: {
    barColor: "bg-[#f3e19d]",
    eyebrowColor: "text-primary",
    headingColor: "text-foreground",
  },
  dark: {
    barColor: "bg-[#a3e635]",
    eyebrowColor: "text-[#a3e635]",
    headingColor: "text-white",
  },
};

export default function SectionEyebrow({
  eyebrow,
  heading,
  tone = "light",
  myClassName = "my-[52px]",
}: SectionEyebrowProps) {
  const { barColor, eyebrowColor, headingColor } = toneStyles[tone];
  return (
    <div className={myClassName}>
      <div
        className={cn("mb-[18px] h-[3px] w-[44px] rounded-full", barColor)}
      />
      <div
        className={cn(
          "mb-[10px] font-mono text-[11px] uppercase tracking-[0.18em]",
          eyebrowColor
        )}
      >
        {eyebrow}
      </div>
      <h2
        className={cn(
          "m-0 text-[26px] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[34px]",
          headingColor
        )}
      >
        {heading}
      </h2>
    </div>
  );
}

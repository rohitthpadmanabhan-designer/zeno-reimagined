import type * as React from "react";
import {
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";

interface ChatDisclaimerProps extends React.HTMLAttributes<HTMLDivElement> {
  setDisplayDisclaimer?: React.Dispatch<React.SetStateAction<boolean>>;
  type?: "info" | "error" | "warning" | "success";
  children: React.ReactNode;
}

const typeStyleMap = {
  info: {
    container:
      "bg-[var(--zeno-secondary-100)] border-[var(--zeno-secondary-200)]",
    iconColor: "var(--zeno-secondary-600)",
  },
  error: {
    container: "bg-red-50 border-red-200",
    iconColor: "#dc2626",
  },
  warning: {
    container: "bg-orange-50 border-orange-200",
    iconColor: "#ea580c",
  },
  success: {
    container: "bg-green-50 border-green-200",
    iconColor: "#16a34a",
  },
} as const;

const TypeIcon = {
  info: InfoIcon,
  error: WarningCircleIcon,
  warning: WarningIcon,
  success: CheckCircleIcon,
};

export default function ChatDisclaimer({
  setDisplayDisclaimer,
  type = "info",
  children,
  className,
  ...rest
}: ChatDisclaimerProps) {
  const IconComponent = TypeIcon[type];
  const styles = typeStyleMap[type];

  return (
    <div
      className={cn(
        "my-4 mb-6 flex gap-2 rounded-sm border p-2 text-xs",
        styles.container,
        className
      )}
      {...rest}
    >
      <IconComponent
        weight="fill"
        style={{ flexShrink: 0 }}
        size={16}
        fill={styles.iconColor}
      />
      <div className="min-w-0 flex-1">{children}</div>
      {setDisplayDisclaimer && (
        <Button
          variant="ghost"
          size="icon-xs"
          className="h-4 w-4 shrink-0 p-0"
          title="Hide disclaimer"
          aria-label="Hide disclaimer"
          onClick={() => setDisplayDisclaimer((prev) => !prev)}
        >
          <XIcon size={12} />
        </Button>
      )}
    </div>
  );
}

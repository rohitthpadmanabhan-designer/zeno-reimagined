import type * as React from "react";
import {
  WarningIcon,
  InfoIcon,
  WarningCircleIcon,
  CheckCircleIcon,
} from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";

interface ChatStatusInfoProps extends React.HTMLAttributes<HTMLDivElement> {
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

export default function ChatStatusInfo({
  type = "error",
  children,
  className,
  ...rest
}: ChatStatusInfoProps) {
  const IconComponent = TypeIcon[type];
  const styles = typeStyleMap[type];

  return (
    <div
      className={cn(
        "mx-4 flex gap-2 rounded-t-md border border-b-0 px-2 py-4 text-xs [&_a]:text-primary [&_a]:underline [&_svg]:mt-0.5",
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
    </div>
  );
}

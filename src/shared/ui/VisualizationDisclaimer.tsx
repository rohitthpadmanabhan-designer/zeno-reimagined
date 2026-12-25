import { SparkleIcon } from "@phosphor-icons/react";

import { useTranslation } from "@/src/shared/lib/i18n";
import { cn } from "@/src/shared/lib/cn";

interface VisualizationDisclaimerProps {
  variant?: "inline" | "overlay";
}

export default function VisualizationDisclaimer({
  variant = "inline",
}: VisualizationDisclaimerProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "rounded-md border border-[var(--zeno-neutral-300)] bg-background p-2.5 text-foreground",
        variant === "overlay" && "max-w-[calc(100%-16px)] md:max-w-[640px]"
      )}
    >
      <div className="flex items-start gap-2">
        <SparkleIcon
          weight="fill"
          className="mt-0.5 size-4 shrink-0 text-[var(--zeno-secondary-500)]"
        />
        <p className="flex-1 text-xs text-muted-foreground">
          {t("analysis.disclaimer")}
        </p>
      </div>
    </div>
  );
}

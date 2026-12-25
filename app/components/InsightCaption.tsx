import { useState } from "react";
import {
  DATASET_CARD_BY_ID,
  type DatasetCardConfig,
} from "@/app/constants/datasets";
import { datasetCardInfo } from "@/app/utils/datasetCardInfo";
import type { AnalyzedDataset } from "@/src/entities/insight";
import { cn } from "@/src/shared/lib/cn";
import { VERIFICATION_EYEBROW } from "@/src/shared/ui/entity-card";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { DatasetInfoModal } from "./DatasetInfoModal";
import { i18n, useTranslation } from "@/src/shared/lib/i18n";

function sourceDataNote(datasetName: string | undefined, linked: boolean) {
  if (!datasetName) return i18n.t("analysis.caption.note");
  return linked
    ? i18n.t("analysis.caption.note.linked", { dataset: datasetName })
    : i18n.t("analysis.caption.note.named", { dataset: datasetName });
}

function CaptionTooltip({ heading, body }: { heading: string; body: string }) {
  return (
    <div className="flex max-w-[296px] flex-col gap-0.5">
      <p className="font-sans text-xs leading-[150%] font-medium text-white">
        {heading}
      </p>
      <p className="font-sans text-xs leading-[150%] font-normal text-[#B2B6BD]">
        {body}
      </p>
    </div>
  );
}

const NAME_CLASS =
  "inline-block max-w-[28ch] truncate align-bottom tracking-[0.01em] text-[#3A4048]";

const LINK_CLASS = "text-[var(--zeno-fg-link)] underline";

function DatasetNameButton({
  name,
  card,
}: {
  name: string;
  card: DatasetCardConfig;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={cn(
          NAME_CLASS,
          LINK_CLASS,
          "cursor-pointer underline-offset-2 focus-visible:rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--zeno-fg-link)] print:text-[#3A4048] print:no-underline"
        )}
        title={name}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {name}
      </button>
      <DatasetInfoModal
        isOpen={open}
        onClose={() => setOpen(false)}
        {...datasetCardInfo(card)}
      />
    </>
  );
}

export default function InsightCaption({
  curated,
  dataset,
  showLearnMore = true,
}: {
  curated?: boolean;
  dataset?: AnalyzedDataset;
  showLearnMore?: boolean;
}) {
  const { t } = useTranslation();
  const named = curated && dataset?.name ? dataset : undefined;
  const name = named?.name;
  const card =
    named?.id !== undefined ? DATASET_CARD_BY_ID[named.id] : undefined;
  const spec = VERIFICATION_EYEBROW[curated ? "verified" : "ai-generated"];
  const BadgeIcon = spec.Icon;
  return (
    <div className="flex h-4 items-center gap-1">
      {BadgeIcon && (
        <BadgeIcon size={12} weight={spec.iconWeight} color={spec.iconColor} />
      )}
      <span
        className="font-mono text-[10px] leading-4 font-normal tracking-[0.03em] whitespace-nowrap"
        style={{ color: spec.color }}
      >
        {!curated ? (
          t("analysis.caption.aiAssisted")
        ) : name ? (
          <>
            {t("infoTooltip.term", { label: t("analysis.caption.source") })}{" "}
            {card ? (
              <DatasetNameButton name={name} card={card} />
            ) : (
              <span className={NAME_CLASS} title={name}>
                {name}
              </span>
            )}
          </>
        ) : (
          t("analysis.caption.sourceData")
        )}
        {showLearnMore && (
          <span className="print:hidden">
            {" · "}
            <Tooltip
              variant="dark"
              content={
                curated ? (
                  <CaptionTooltip
                    heading={t("analysis.caption.sourceData")}
                    body={sourceDataNote(name, !!card)}
                  />
                ) : (
                  <CaptionTooltip
                    heading={t("analysis.caption.aiAssisted")}
                    body={t("analysis.disclaimer")}
                  />
                )
              }
              showArrow
              positioning={{ placement: "bottom" }}
              openDelay={100}
              closeDelay={100}
            >
              <span
                className={cn(LINK_CLASS, "cursor-help")}
                tabIndex={0}
                aria-label={
                  curated
                    ? t("analysis.caption.learnMore.sourceData")
                    : t("analysis.caption.learnMore.aiAssisted")
                }
              >
                {t("analysis.caption.learnMore")}
              </span>
            </Tooltip>
          </span>
        )}
      </span>
    </div>
  );
}

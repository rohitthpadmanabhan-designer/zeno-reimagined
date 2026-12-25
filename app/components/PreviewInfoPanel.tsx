import { ArrowSquareOutIcon, InfoIcon, XIcon } from "@phosphor-icons/react";
import { PREVIEW_LINKS } from "@/src/shared/config/preview-content";
import { useTranslation } from "@/src/shared/lib/i18n";
import PreviewSupportLinks from "./PreviewSupportLinks";

interface PreviewInfoPanelProps {
  onClose: () => void;
}

export default function PreviewInfoPanel({ onClose }: PreviewInfoPanelProps) {
  const { t } = useTranslation();

  return (
    <div className="absolute top-[calc(100%+8px)] left-0 z-1400 flex w-[400px] flex-col gap-3 rounded-lg border border-[#E0E2E5] bg-white p-4 shadow-[0px_0px_1px_0px_rgba(24,24,27,0.3),0px_24px_40px_0px_rgba(24,24,27,0.16)]">
      {/* Close button */}
      <button
        type="button"
        className="absolute top-5 right-6 flex cursor-pointer items-center justify-center border-none bg-transparent p-0 text-[#B2B6BD] hover:text-[#656E7B]"
        onClick={onClose}
        aria-label={t("preview.close")}
      >
        <XIcon size={16} />
      </button>

      {/* Icon badge */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F9B9]">
        <InfoIcon size={16} color="#8E9954" weight="fill" />
      </div>

      {/* Title + Body */}
      <div>
        <p className="font-sans text-sm font-medium leading-[1.4] text-[#131619]">
          {t("preview.title")}
        </p>
        <p className="mt-1 font-sans text-xs font-normal leading-[1.5] text-[#656E7B]">
          {t("preview.body")}
        </p>
        <p className="mt-4 font-sans text-xs font-normal leading-[1.5] text-[#656E7B]">
          <PreviewSupportLinks linkColor="#0049AA" />
        </p>
      </div>

      {/* Footer separator */}
      <div className="border-t border-[#E0E2E5] pt-3">
        <div className="flex flex-wrap gap-3">
          {PREVIEW_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-sans text-xs font-normal leading-[1.5] text-[#0049AA] no-underline"
            >
              <ArrowSquareOutIcon size={16} />
              {t(link.labelKey)}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useTranslation } from "@/src/shared/lib/i18n";

export default function BetaTag() {
  const { t } = useTranslation();
  return (
    <div className="bg-lime-400 rounded-sm px-[6px] py-[1px] shrink-0">
      <span className="block font-mono text-[10px] font-medium tracking-[0.4px] uppercase text-neutral-900">
        {t("dashboards.betaTag")}
      </span>
    </div>
  );
}

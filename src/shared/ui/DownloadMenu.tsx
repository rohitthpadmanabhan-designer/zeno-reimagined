import { useId } from "react";
import {
  CaretDownIcon,
  ClockIcon,
  DownloadSimpleIcon,
  FileCsvIcon,
  ImageIcon,
} from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { cn } from "@/src/shared/lib/cn";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * The widget action bar's "Download ▾" menu: the data as CSV and, for a
 * chart, its image. Shared by the chart card and the dashboard alerts list,
 * so every widget's download reads and behaves the same.
 *
 * A widget with files that the server prepares on request passes them as
 * `requestItems`. The menu then lists them under "Prepared on request",
 * after the files it saves at once under "Instant" (design A1).
 */
export default function DownloadMenu({
  onCsv,
  csvLabel,
  csvDescription,
  onImage,
  loading,
  disabled,
  requestItems,
}: {
  onCsv: () => void;
  /** The CSV item's name, for a menu that offers more than one data file. */
  csvLabel?: string;
  /** A line under the CSV item's name: what the file holds. */
  csvDescription?: string;
  /** Offered only when given (a chart on show, not its table). */
  onImage?: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** Files the server prepares on request. Their values must not be "csv" or "png". */
  requestItems?: DownloadItem[];
}) {
  const { t } = useTranslation();
  const instant = (
    <>
      <DownloadMenuItem
        value="csv"
        icon={<FileCsvIcon size={14} />}
        label={csvLabel ?? t("downloadMenu.csv")}
        description={csvDescription}
        onSelect={onCsv}
      />
      {onImage && (
        <DownloadMenuItem
          value="png"
          icon={<ImageIcon size={14} />}
          label={t("downloadMenu.image")}
          onSelect={onImage}
        />
      )}
    </>
  );

  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            size="xs"
            variant="outline"
            className="h-6 sm:h-6 rounded-sm text-[var(--zeno-neutral-500)]"
            loading={loading}
            disabled={disabled}
          />
        }
      >
        <DownloadSimpleIcon size={14} />
        {t("downloadMenu.label")}
        <CaretDownIcon size={12} />
      </MenuTrigger>
      <MenuPopup
        side="bottom"
        align="start"
        className="z-1400 min-w-[180px] max-w-[320px]"
      >
        {requestItems ? (
          <>
            <MenuGroup>
              <GroupLabel>{t("downloadMenu.instant")}</GroupLabel>
              {instant}
            </MenuGroup>
            <MenuSeparator />
            <MenuGroup>
              <GroupLabel className="text-primary">
                <ClockIcon size={12} />
                {t("downloadMenu.onRequest")}
              </GroupLabel>
              {requestItems.map((item) => (
                <DownloadMenuItem key={item.value} {...item} />
              ))}
            </MenuGroup>
          </>
        ) : (
          instant
        )}
      </MenuPopup>
    </Menu>
  );
}

/** A group's heading, in the design's mono caps. */
function GroupLabel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <MenuGroupLabel
      className={cn(
        "flex items-center gap-1.5 font-mono text-[10px] font-normal uppercase tracking-[0.5px] text-[var(--zeno-neutral-500)]",
        className
      )}
    >
      {children}
    </MenuGroupLabel>
  );
}

/**
 * One file in the menu: an icon, its name and, optionally, a line on what it
 * holds or why it is not available. The name alone names the item; the line
 * describes it.
 */
interface DownloadItem {
  /** Unique in the menu: it selects by value. */
  value: string;
  icon: React.ReactNode;
  label: string;
  description?: string;
  disabled?: boolean;
  onSelect: () => void;
}

function DownloadMenuItem({
  icon,
  label,
  description,
  disabled,
  onSelect,
}: DownloadItem) {
  const id = useId();
  return (
    <MenuItem
      disabled={disabled}
      onClick={onSelect}
      className={cn(description && "items-start")}
      aria-labelledby={`${id}-label`}
      aria-describedby={description ? `${id}-description` : undefined}
    >
      {/* The name's line height, so the icon stays level with the name
          when a description runs under it. */}
      <span className="flex h-5 shrink-0 items-center">{icon}</span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span id={`${id}-label`}>{label}</span>
        {description && (
          <span
            id={`${id}-description`}
            className="text-xs leading-4 whitespace-normal text-[var(--zeno-neutral-500)]"
          >
            {description}
          </span>
        )}
      </div>
    </MenuItem>
  );
}

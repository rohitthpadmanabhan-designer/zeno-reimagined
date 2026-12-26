import {
  CaretDownIcon,
  CaretRightIcon,
  ChatCircleIcon,
  GridFourIcon,
  ListIcon,
  MagnifyingGlassIcon,
  ShareNetworkIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { Link, usePathname } from "@/src/shared/lib/router";
import { useTranslation } from "@/src/shared/lib/i18n";
import useSidebarStore from "@/app/store/sidebarStore";
import useChatStore from "@/app/store/chatStore";
import { mapTabHref } from "@/app/utils/threadNavigation";
import { HORIZON_TOP_BAR_HEIGHT_PX } from "@/src/shared/lib/exploration-layout/horizon-felt-layout";
import WhatsNewModal from "@/app/components/WhatsNewModal";
import MenuSideBar from "@/app/components/MenuSideBar";

export function HorizonMapTopBar({
  holdWhatsNew,
  layerTitle,
}: {
  holdWhatsNew?: () => boolean;
  layerTitle?: string | null;
}) {
  const { t } = useTranslation();
  const { setMenuOpen, openHorizonAssistant, horizonAssistantOpen } =
    useSidebarStore();
  const { currentThreadId } = useChatStore();
  const pathname = usePathname() ?? "";
  const onMap = pathname.startsWith("/app");

  return (
    <header
      className="pointer-events-auto relative z-1300 flex shrink-0 items-center justify-between border-b border-border bg-background px-4"
      style={{ height: HORIZON_TOP_BAR_HEIGHT_PX }}
    >
      <WhatsNewModal holdAutoOpen={holdWhatsNew} />
      <MenuSideBar />
      <div className="flex min-w-0 items-center gap-2.5">
        <Tooltip content={t("nav.menu")} showArrow>
          <Button
            variant="ghost"
            size="icon"
            className="size-9 rounded-lg"
            onClick={() => setMenuOpen(true)}
            aria-label={t("header.menu.open")}
          >
            <ListIcon size={20} />
          </Button>
        </Tooltip>
        <Link
          href="/"
          className="flex size-[42px] shrink-0 items-center justify-center rounded-sm bg-primary/10 text-sm font-bold text-primary"
          aria-label="Home"
        >
          GNW
        </Link>
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="truncate font-sans text-[22px] font-semibold leading-7 text-zeno-neutral-800">
            Horizon
          </span>
          <span className="truncate font-sans text-[22px] leading-7 text-zeno-neutral-600">
            Preview
          </span>
        </div>
        <CaretDownIcon className="size-3.5 shrink-0 text-zeno-neutral-600" />
        <span
          className="mx-0.5 h-[22px] w-px shrink-0 bg-border"
          aria-hidden
        />
        <Link
          href={mapTabHref(currentThreadId)}
          className="truncate font-sans text-xl leading-[26px] text-zeno-neutral-500 no-underline hover:text-foreground"
        >
          {t("nav.map")}
        </Link>
        {onMap && layerTitle ? (
          <>
            <CaretRightIcon
              className="size-3.5 shrink-0 text-zeno-neutral-400"
              aria-hidden
            />
            <span className="truncate font-sans text-xl font-medium leading-[26px] text-zeno-neutral-800">
              {layerTitle}
            </span>
          </>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <Badge
          size="sm"
          className="hidden h-9 rounded-full border border-border bg-brand-50 px-0 md:inline-flex"
        >
          <span className="flex size-9 items-center justify-center">
            <UserIcon size={18} className="text-zeno-neutral-800" />
          </span>
        </Badge>
        <Button variant="ghost" size="icon" className="size-9 rounded-lg">
          <GridFourIcon size={22} />
          <span className="sr-only">Grid</span>
        </Button>
        <Button variant="ghost" size="icon" className="size-9 rounded-lg">
          <MagnifyingGlassIcon size={22} />
          <span className="sr-only">Search</span>
        </Button>
        <Button
          variant={horizonAssistantOpen ? "secondary" : "ghost"}
          size="icon"
          className="size-9 rounded-lg"
          onClick={() => openHorizonAssistant()}
          aria-label="Open agent chat"
        >
          <ChatCircleIcon size={22} />
        </Button>
        <Button variant="ghost" size="sm" className="h-9 gap-1 px-2.5 font-medium">
          <ShareNetworkIcon size={18} />
          Share
        </Button>
        <Button
          size="sm"
          className="h-9 rounded bg-[#FA7319] px-4 font-medium text-[#24170F] hover:bg-[#FA7319]/90"
        >
          Done
        </Button>
      </div>
    </header>
  );
}
import { Component, type ErrorInfo, type ReactNode } from "react";
import { WarningCircleIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * Keeps one failing widget from taking the dashboard down with it.
 *
 * A dashboard is a page of independent widgets, several of which own a live
 * MapLibre instance. MapLibre throws from its own render loop when a map is
 * torn down while a frame or a tile is still in flight — a reorder, a section
 * move, or a dev-server hot reload can all trigger that — and an unguarded
 * throw in a layout effect unmounts the whole route. One broken card is a far
 * better failure than a blank dashboard.
 *
 * `resetKey` clears the error when the widget's own content changes, so a card
 * that failed once is retried on the next edit rather than staying broken for
 * the life of the page.
 */
export default class DashboardWidgetBoundary extends Component<
  { children: ReactNode; resetKey?: string },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: { resetKey?: string }) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Dashboard widget failed to render", error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex flex-col items-center justify-center gap-2 min-h-[120px] px-6 text-center bg-[#F7F9FF] border border-[#DDE2F5] rounded-sm text-muted-foreground">
        <WarningCircleIcon size={24} />
        <FallbackText onRetry={() => this.setState({ failed: false })} />
      </div>
    );
  }
}

/** The failed card's words and retry; a function component, for the hook. */
function FallbackText({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <>
      <p className="text-sm">{t("dashboards.widget.failed")}</p>
      <Button size="xs" variant="outline" onClick={onRetry}>
        {t("dashboards.widget.retry")}
      </Button>
    </>
  );
}

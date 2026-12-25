import { Component, type ReactNode } from "react";
import { WarningIcon } from "@phosphor-icons/react";

import { useTranslation } from "@/src/shared/lib/i18n";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/** A function component, so the text follows the language: a class has no hooks. */
function WidgetErrorMessage({ title }: { title?: string }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-md border border-destructive/40 bg-red-50 p-4">
      <div className="mb-1 flex items-center gap-2">
        <WarningIcon weight="fill" className="size-4 text-destructive" />
        <p className="text-sm font-medium">
          {title ?? t("analysis.error.visualization")}
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        {t("analysis.error.description")}
      </p>
    </div>
  );
}

export default class WidgetErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Widget rendering error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return <WidgetErrorMessage title={this.props.fallbackTitle} />;
    }

    return this.props.children;
  }
}

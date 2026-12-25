import { ReactNode, useState } from "react";
import { CaretDownIcon, CaretRightIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";

interface ExpanderProps {
  readonly title: string;
  /** Optional Phosphor icon shown before the title. */
  readonly icon?: ReactNode;
  readonly defaultOpen?: boolean;
  readonly children: ReactNode;
}

/** Collapsible section (Streamlit st.expander equivalent). */
export function Expander({
  title,
  icon,
  defaultOpen = false,
  children,
}: ExpanderProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-sm border border-border bg-card">
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start font-medium"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        {open ? <CaretDownIcon /> : <CaretRightIcon />}
        {icon ? (
          <span className="inline-flex items-center text-muted-foreground/70">
            {icon}
          </span>
        ) : null}
        {title}
      </Button>
      {open ? <div className="px-4 pt-1 pb-4">{children}</div> : null}
    </div>
  );
}

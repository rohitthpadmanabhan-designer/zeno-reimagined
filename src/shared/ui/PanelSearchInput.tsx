import { useEffect, useRef } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/ui/coss/input-group";

export interface PanelSearchInputProps {
  /** Accessible name ("Search areas"). */
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  /** Escape on an empty box: the caller closes the panel. */
  onEscapeEmpty: () => void;
  /**
   * Focus on open, desktop only — on mobile it would pop the keyboard over
   * the bottom sheet.
   */
  autoFocusOnDesktop?: boolean;
}

/**
 * Search box at the top of an exploration panel. Escape clears the query
 * first and only asks to close the panel once it's already empty.
 */
export function PanelSearchInput({
  label,
  placeholder,
  value,
  onChange,
  onEscapeEmpty,
  autoFocusOnDesktop = false,
}: PanelSearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autoFocusOnDesktop) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches
    ) {
      inputRef.current?.focus();
    }
  }, [autoFocusOnDesktop]);

  return (
    <InputGroup className="shrink-0 rounded-[4px] border-[rgba(19,22,25,0.3)] bg-white">
      <InputGroupInput
        ref={inputRef}
        size="sm"
        type="text"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          if (value) onChange("");
          else onEscapeEmpty();
        }}
        className="text-xs sm:text-xs"
      />
      <InputGroupAddon align="inline-start">
        <MagnifyingGlassIcon size={14} color="#656E7B" />
      </InputGroupAddon>
    </InputGroup>
  );
}

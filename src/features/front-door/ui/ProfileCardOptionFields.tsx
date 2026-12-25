"use client";

import { useMemo, useRef, useState } from "react";
import { CaretDownIcon, XIcon } from "@phosphor-icons/react";
import { OptionalMarker } from "@/app/components/RequirementHint";
import { cn } from "@/src/shared/lib/cn";
import { Button } from "@/src/shared/ui/coss/button";
import { Field, FieldLabel } from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/ui/coss/select";

interface OptionFieldProps {
  id: string;
  label: string;
  optional?: boolean;
  placeholder: string;
  options: Record<string, string>;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

interface OptionItem {
  value: string;
  label: string;
}

function useSortedItems(options: Record<string, string>): OptionItem[] {
  return useMemo(
    () =>
      Object.entries(options)
        .map(([code, text]) => ({ value: code, label: text }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [options]
  );
}

/** Contains, ignoring case and accents: "portu" and "Portugues" find "Português". */
function foldText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function FieldLabelText({
  label,
  optional,
}: {
  label: string;
  optional: boolean;
}) {
  return (
    <>
      {label}
      {optional && <OptionalMarker />}
    </>
  );
}

/** A short list (sector): pick one. */
export function OptionSelect({
  id,
  label,
  optional = false,
  placeholder,
  options,
  value,
  disabled = false,
  onChange,
}: OptionFieldProps) {
  const items = useSortedItems(options);
  const labelId = `${id}-label`;

  return (
    <Field>
      <FieldLabel id={labelId} htmlFor={id}>
        <FieldLabelText label={label} optional={optional} />
      </FieldLabel>
      <Select
        value={value || null}
        disabled={disabled}
        onValueChange={(next) => onChange(next ?? "")}
      >
        <SelectTrigger
          id={id}
          size="sm"
          aria-labelledby={labelId}
          className="w-full bg-background disabled:bg-muted"
        >
          <SelectValue placeholder={placeholder}>
            {(val) =>
              val ? (options[String(val)] ?? String(val)) : placeholder
            }
          </SelectValue>
        </SelectTrigger>
        <SelectPopup className="max-h-60">
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  );
}

/**
 * A long list (≈250 countries, the languages): type to narrow it, then pick.
 */
export function OptionCombobox({
  id,
  label,
  optional = false,
  placeholder,
  options,
  value,
  onChange,
}: Omit<OptionFieldProps, "disabled">) {
  const items = useSortedItems(options);
  const picked = value ? (options[value] ?? "") : "";
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(picked);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync displayed text when external value changes while closed.
  const [prevPicked, setPrevPicked] = useState(picked);
  if (picked !== prevPicked) {
    setPrevPicked(picked);
    setText(picked);
  }

  const filteredItems = useMemo(() => {
    if (!query) return items;
    const needle = foldText(query);
    return items.filter((item) => foldText(item.label).includes(needle));
  }, [items, query]);

  const selectItem = (item: OptionItem) => {
    onChange(item.value);
    setText(item.label);
    setQuery("");
    setOpen(false);
  };

  return (
    <Field>
      <FieldLabel htmlFor={id}>
        <FieldLabelText label={label} optional={optional} />
      </FieldLabel>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setQuery("");
            setText(picked);
          }
        }}
      >
        <div className="relative flex w-full items-center">
          <PopoverTrigger
            nativeButton={false}
            render={
              <div className="w-full">
                <Input
                  ref={inputRef}
                  id={id}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={open}
                  size="sm"
                  className={cn(
                    "w-full bg-background",
                    optional ? "pr-14" : "pr-8"
                  )}
                  placeholder={placeholder}
                  value={text}
                  onFocus={(e) => {
                    e.currentTarget.select();
                  }}
                  onClick={() => setOpen(true)}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setText(nextVal);
                    setQuery(nextVal);
                    setHighlightedIndex(0);
                    if (!open) setOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      if (!open) setOpen(true);
                      setHighlightedIndex((i) =>
                        Math.min(i + 1, Math.max(filteredItems.length - 1, 0))
                      );
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setHighlightedIndex((i) => Math.max(i - 1, 0));
                    } else if (
                      e.key === "Enter" &&
                      open &&
                      filteredItems[highlightedIndex]
                    ) {
                      e.preventDefault();
                      selectItem(filteredItems[highlightedIndex]);
                    } else if (e.key === "Escape") {
                      setOpen(false);
                      setQuery("");
                      setText(picked);
                    }
                  }}
                  onBlur={() => {
                    setText(picked);
                  }}
                />
              </div>
            }
          />
          <div className="absolute right-1.5 flex items-center gap-0.5">
            {optional && value && (
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                className="h-5 min-h-5 w-5 min-w-5 p-0 text-muted-foreground"
                aria-label={`Clear ${label}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange("");
                  setText("");
                  setQuery("");
                }}
              >
                <XIcon size={12} />
              </Button>
            )}
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              className="h-5 min-h-5 w-5 min-w-5 p-0 text-muted-foreground"
              aria-label={`Toggle ${label}`}
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setOpen((prev) => !prev)}
            >
              <CaretDownIcon size={12} />
            </Button>
          </div>
        </div>
        <PopoverPopup
          align="start"
          className="max-h-60 w-[var(--anchor-width)] overflow-y-auto p-1"
        >
          {filteredItems.length === 0 ? (
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              No matches
            </div>
          ) : (
            <div role="listbox" aria-label={label}>
              {filteredItems.map((item, idx) => {
                const selected = item.value === value;
                const highlighted = idx === highlightedIndex;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={cn(
                      "flex w-full cursor-pointer items-center rounded-sm px-2 py-1.5 text-left text-sm",
                      highlighted && "bg-accent text-accent-foreground",
                      selected && "font-medium"
                    )}
                    onMouseDown={(e) => {
                      e.preventDefault();
                    }}
                    onClick={() => selectItem(item)}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </PopoverPopup>
      </Popover>
    </Field>
  );
}

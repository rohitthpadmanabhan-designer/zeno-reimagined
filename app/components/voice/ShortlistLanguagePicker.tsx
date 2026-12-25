import { useMemo, useState } from "react";
import {
  CaretDownIcon,
  CheckIcon,
  MagnifyingGlassIcon,
  TranslateIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import {
  VOICE_LANGUAGE_FAMILIES,
  type VoiceLanguageFamily,
} from "@/app/utils/speechLang";
import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import { cn } from "@/src/shared/lib/cn";

const TOTAL_COUNT = VOICE_LANGUAGE_FAMILIES.reduce(
  (n, f) => n + (f.variants ? f.variants.length : 1),
  0
);

const COMMON_FAMILIES = VOICE_LANGUAGE_FAMILIES.filter((f) => f.common);
const SORTED_FAMILIES = [...VOICE_LANGUAGE_FAMILIES].sort((a, b) =>
  a.base.localeCompare(b.base)
);

function familyMatches(f: VoiceLanguageFamily, q: string): boolean {
  const haystack = [
    f.base,
    f.native,
    ...(f.variants?.flatMap((v) => [v.name, v.tag]) ?? []),
  ];
  return haystack.some((s) => s.toLowerCase().includes(q));
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2.5 pt-1.5 pb-1 font-mono text-[9.5px] tracking-[0.5px] text-gray-500 uppercase">
      {children}
    </p>
  );
}

function LanguageIcon({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex text-gray-500">{children}</span>;
}

/**
 * Searchable language picker: a "Common" shortlist (with regional variant
 * chips) shown first, an expander to the full alphabetical list, live search,
 * and an empty state. Selecting a language calls `onChange` with its BCP-47 tag.
 */
export default function ShortlistLanguagePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (code: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const q = query.trim().toLowerCase();
  const hasQuery = q.length > 0;
  const showCommon = !hasQuery && !expanded;

  const filtered = useMemo(
    () =>
      hasQuery
        ? SORTED_FAMILIES.filter((f) => familyMatches(f, q))
        : SORTED_FAMILIES,
    [hasQuery, q]
  );

  const renderFamily = (f: VoiceLanguageFamily) => {
    if (f.variants) {
      const anyActive = f.variants.some((v) => v.code === value);
      return (
        <div key={f.base} className="flex flex-col gap-1.5 px-2.5 py-1.5">
          <Button
            type="button"
            variant="ghost"
            className="h-auto justify-between gap-2 p-0"
            onClick={() => onChange(f.variants![0].code)}
          >
            <span className="text-[12.5px] whitespace-nowrap text-foreground">
              {f.base}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-[11.5px] whitespace-nowrap text-gray-500">
                {f.native}
              </span>
              {anyActive && (
                <span className="inline-flex text-primary">
                  <CheckIcon size={13} weight="bold" />
                </span>
              )}
            </span>
          </Button>
          <div className="flex flex-wrap gap-1.5">
            {f.variants.map((v) => {
              const on = v.code === value;
              return (
                <Button
                  key={v.code}
                  type="button"
                  variant="ghost"
                  className={cn(
                    "h-auto rounded-full border px-2 py-0.5 text-[11px] font-normal",
                    on
                      ? "border-primary bg-primary text-white hover:bg-primary/90"
                      : "border-border bg-white text-muted-foreground"
                  )}
                  onClick={() => onChange(v.code)}
                >
                  {v.tag}
                </Button>
              );
            })}
          </div>
        </div>
      );
    }

    const on = f.code === value;
    return (
      <Button
        key={f.base}
        type="button"
        variant="ghost"
        className={cn(
          "h-auto w-full justify-between gap-2 rounded-md px-2.5 py-1.5 hover:bg-gray-100",
          on ? "bg-[var(--zeno-primary-50)]" : "bg-transparent"
        )}
        onClick={() => onChange(f.code as string)}
      >
        <span className="text-[12.5px] whitespace-nowrap text-foreground">
          {f.base}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-[11.5px] whitespace-nowrap text-gray-500">
            {f.native}
          </span>
          {on && (
            <span className="inline-flex text-primary">
              <CheckIcon size={13} weight="bold" />
            </span>
          )}
        </span>
      </Button>
    );
  };

  return (
    <div className="w-[262px] max-w-full">
      {/* Search */}
      <div className="border-b border-gray-100 p-1.5">
        <div className="flex items-center gap-1.5 rounded-md border border-gray-100 bg-gray-50 px-2 py-1.5">
          <LanguageIcon>
            <MagnifyingGlassIcon size={13} />
          </LanguageIcon>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${TOTAL_COUNT} languages`}
            aria-label="Search languages"
            autoFocus
            className="h-auto min-w-0 flex-1 border-none bg-transparent p-0 text-[12.5px] shadow-none focus-visible:ring-0 focus-visible:outline-none"
          />
          {hasQuery && (
            <Button
              type="button"
              variant="ghost"
              className="h-auto min-w-0 p-0 text-gray-500"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <XCircleIcon size={14} />
            </Button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="max-h-[280px] overflow-y-auto p-1">
        {showCommon ? (
          <>
            <SectionLabel>Common</SectionLabel>
            {COMMON_FAMILIES.map(renderFamily)}
            <Button
              type="button"
              variant="ghost"
              className="mt-0.5 h-auto w-full justify-between gap-2 rounded-none border-t border-gray-100 px-2.5 py-1.5"
              onClick={() => setExpanded(true)}
            >
              <span className="text-xs font-medium text-primary">
                Show all {TOTAL_COUNT} languages
              </span>
              <span className="inline-flex text-primary">
                <CaretDownIcon size={12} />
              </span>
            </Button>
          </>
        ) : filtered.length > 0 ? (
          <>
            <SectionLabel>
              {hasQuery
                ? `${filtered.length} result${filtered.length === 1 ? "" : "s"}`
                : "All languages"}
            </SectionLabel>
            {filtered.map(renderFamily)}
          </>
        ) : (
          <div className="flex flex-col items-center px-3 py-5">
            <span className="text-gray-400">
              <TranslateIcon size={18} />
            </span>
            <p className="mt-1.5 text-center text-xs text-muted-foreground">
              No languages match “{query}”
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

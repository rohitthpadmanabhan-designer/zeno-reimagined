import { useRef, useState } from "react";
import {
  ArrowsOutLineHorizontalIcon,
  ChatTeardropDotsIcon,
  CheckIcon,
  DotsSixVerticalIcon,
  LinkIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  PencilSimpleIcon,
  TextBIcon,
  TextHOneIcon,
  TextHThreeIcon,
  TextHTwoIcon,
  TextItalicIcon,
  XIcon,
} from "@phosphor-icons/react";

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/src/shared/ui/coss/alert-dialog";
import { Button } from "@/src/shared/ui/coss/button";
import { Textarea } from "@/src/shared/ui/coss/textarea";
import { useTranslation } from "@/src/shared/lib/i18n";

import { toaster } from "@/src/shared/ui/toaster";
import {
  bulletApply,
  headingApply,
  numberApply,
  prefixLines,
  wrapSelection,
  type EditResult,
} from "../lib/markdown-toolbar";
import type { NoteSource } from "../lib/widgets";
import DashboardTextWidget from "./DashboardTextWidget";
import NoteCaption from "./NoteCaption";

// Notes are the only dashboard content with unbounded height (tables
// paginate, maps and charts are fixed) — cap the body at the tall-map
// height and scroll internally so one long note can't dominate the page.
const NOTE_BODY_MAX_H = "520px";
// Floor so a one-line note still reads as a card, not a sliver.
const NOTE_BODY_MIN_H = "80px";

/**
 * A `widget_type: "text"` dashboard card — a white note per the Figma
 * "text widget" frames. Unlike the analysis/map card it has no title: the
 * header carries the note's provenance caption and (for owners) the actions. The
 * pencil enters a raw-markdown edit mode (grey header, blue focus border, a
 * syntax toolbar, and a Done button) rather than a title rename; Done persists
 * `config.text` via `onSaveText`. Mutations are owned by the grid and passed as
 * callbacks, matching `DashboardWidgetCard`.
 */
export default function DashboardTextWidgetCard({
  text,
  source,
  placeholder,
  isOwner,
  isDouble,
  onArmDrag,
  onToggleSize,
  onSaveText,
  onRemove,
}: {
  /** The note's markdown body, or null when empty (shows `placeholder`). */
  text: string | null;
  /** Who wrote the note, which picks its caption. */
  source: NoteSource;
  /** Copy shown in the body when the note is empty. */
  placeholder: string | null;
  isOwner: boolean;
  isDouble: boolean;
  /** Pointer down on the drag handle — arms the grid item's HTML5 drag. */
  onArmDrag: (event: React.PointerEvent) => void;
  onToggleSize: () => void;
  /** Persist the edited markdown (blank clears the note). */
  onSaveText: (text: string) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  // null = not editing; a string is the in-progress markdown draft.
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft !== null;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Body height captured as editing begins, so swapping the rendered note for
  // the textarea keeps the card exactly the same size (no jump, and the grid
  // neighbour doesn't reflow). Released on exit.
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);

  const startEditing = () => {
    setLockedHeight(bodyRef.current?.offsetHeight ?? null);
    setDraft(text ?? "");
  };

  const exitEditing = () => {
    setLockedHeight(null);
    setDraft(null);
  };

  const commitEdit = () => {
    const next = draft ?? "";
    exitEditing();
    if (next !== (text ?? "")) onSaveText(next);
  };

  const addToConversation = () => {
    // False door — measure interest before building the real flow.
    toaster.create({
      title: t("dashboards.header.comingSoon"),
      description: t("dashboards.widget.addToChat.unavailable"),
      type: "info",
      duration: 3000,
    });
  };

  // Run a pure transform against the textarea's live selection (only ever
  // invoked from a toolbar click), then re-apply the returned selection once
  // React has painted the new value.
  const applyEdit = (
    fn: (value: string, start: number, end: number) => EditResult
  ) => {
    const el = textareaRef.current;
    const value = draft ?? "";
    const start = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    const result = fn(value, start, end);
    setDraft(result.value);
    requestAnimationFrame(() => {
      const node = textareaRef.current;
      if (!node) return;
      node.focus();
      node.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  };

  const TOOLBAR_GROUPS: {
    key: string;
    label: string;
    Glyph: React.ComponentType<{ size?: number }>;
    run: () => void;
  }[][] = [
    [
      {
        key: "h1",
        label: t("dashboards.note.toolbar.heading1"),
        Glyph: TextHOneIcon,
        run: () =>
          applyEdit((v, s, e) => prefixLines(v, s, e, headingApply(1))),
      },
      {
        key: "h2",
        label: t("dashboards.note.toolbar.heading2"),
        Glyph: TextHTwoIcon,
        run: () =>
          applyEdit((v, s, e) => prefixLines(v, s, e, headingApply(2))),
      },
      {
        key: "h3",
        label: t("dashboards.note.toolbar.heading3"),
        Glyph: TextHThreeIcon,
        run: () =>
          applyEdit((v, s, e) => prefixLines(v, s, e, headingApply(3))),
      },
    ],
    [
      {
        key: "bold",
        label: t("dashboards.note.toolbar.bold"),
        Glyph: TextBIcon,
        run: () =>
          applyEdit((v, s, e) =>
            wrapSelection(v, s, e, "**", "**", "bold text")
          ),
      },
      {
        key: "italic",
        label: t("dashboards.note.toolbar.italic"),
        Glyph: TextItalicIcon,
        run: () =>
          applyEdit((v, s, e) =>
            wrapSelection(v, s, e, "*", "*", "italic text")
          ),
      },
    ],
    [
      {
        key: "link",
        label: t("dashboards.note.toolbar.link"),
        Glyph: LinkIcon,
        run: () =>
          applyEdit((v, s, e) =>
            wrapSelection(v, s, e, "[", "](url)", "link text")
          ),
      },
      {
        key: "ol",
        label: t("dashboards.note.toolbar.numberedList"),
        Glyph: ListNumbersIcon,
        run: () => applyEdit((v, s, e) => prefixLines(v, s, e, numberApply())),
      },
      {
        key: "ul",
        label: t("dashboards.note.toolbar.bulletedList"),
        Glyph: ListBulletsIcon,
        run: () => applyEdit((v, s, e) => prefixLines(v, s, e, bulletApply())),
      },
    ],
  ];

  return (
    <div
      className={`flex flex-col bg-white border rounded-sm overflow-hidden ${
        editing ? "border-[#0049AA]" : "border-[#DDE2F5]"
      }`}
    >
      {/* Header — grey toolbar row while editing, else the AI caption + actions */}
      <div
        className={`flex items-center justify-between gap-[8px] pr-[12px] py-[8px] min-h-[36px] border-[#E0E2E5] ${
          editing || !isOwner ? "pl-[12px]" : "pl-[4px]"
        } ${editing ? "bg-[#F4F5F6] border-b" : "bg-white"}`}
      >
        {editing ? (
          <>
            <div className="flex items-center gap-[8px] min-w-0 flex-wrap">
              {TOOLBAR_GROUPS.map((group, groupIndex) => (
                <div className="flex items-center gap-[2px]" key={group[0].key}>
                  {groupIndex > 0 && (
                    <div className="w-[1px] h-[16px] bg-[#D9D9D9] mr-[6px] shrink-0" />
                  )}
                  {group.map(({ key, label, Glyph, run }) => (
                    <Button
                      key={key}
                      aria-label={label}
                      title={label}
                      size="icon-xs"
                      variant="ghost"
                      className="size-[20px] text-muted-foreground"
                      // Keep focus (and the selection) in the textarea so the
                      // transform reads the caret the user left there.
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={run}
                    >
                      <Glyph size={16} />
                    </Button>
                  ))}
                </div>
              ))}
            </div>
            <Button
              size="xs"
              variant="outline"
              className="border-[rgba(19,22,25,0.2)] text-[rgba(19,22,25,0.7)] gap-[4px] shrink-0"
              onClick={commitEdit}
            >
              <CheckIcon size={16} />
              {t("dashboards.note.done")}
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-[4px] min-w-0">
              {isOwner && (
                <span
                  className="inline-flex items-center justify-center size-[16px] text-muted-foreground cursor-grab shrink-0"
                  aria-label={t("dashboards.widget.drag")}
                  onPointerDown={onArmDrag}
                >
                  <DotsSixVerticalIcon size={16} />
                </span>
              )}
              <NoteCaption source={source} />
            </div>
            {isOwner && (
              <div className="flex items-center gap-[4px] shrink-0">
                <Button
                  aria-label={t("dashboards.note.edit")}
                  title={t("dashboards.note.edit")}
                  size="icon-xs"
                  variant="ghost"
                  className="size-[20px] text-muted-foreground"
                  onClick={startEditing}
                >
                  <PencilSimpleIcon size={16} />
                </Button>
                <Button
                  aria-label={t("dashboards.widget.addToChat")}
                  title={t("dashboards.widget.addToChat")}
                  size="icon-xs"
                  variant="ghost"
                  className="size-[20px] text-muted-foreground"
                  onClick={addToConversation}
                >
                  <ChatTeardropDotsIcon size={16} />
                </Button>
                <Button
                  aria-label={t(
                    isDouble
                      ? "dashboards.widget.shrink"
                      : "dashboards.widget.expand"
                  )}
                  title={t(
                    isDouble
                      ? "dashboards.widget.shrink"
                      : "dashboards.widget.expand"
                  )}
                  size="icon-xs"
                  variant="ghost"
                  className="size-[20px] text-muted-foreground"
                  onClick={onToggleSize}
                >
                  <ArrowsOutLineHorizontalIcon size={16} />
                </Button>
                <Button
                  aria-label={t("dashboards.widget.remove")}
                  title={t("dashboards.widget.remove")}
                  size="icon-xs"
                  variant="ghost"
                  className="size-[20px] text-muted-foreground"
                  onClick={() => setConfirmOpen(true)}
                >
                  <XIcon size={16} />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Divider inset from the card edges, matching the analysis card. In
          edit mode the filled grey header carries its own full-width border. */}
      {!editing && <div className="mx-[8px] border-b border-[#E0E2E5]" />}

      {/* Body — the raw-markdown editor, the rendered note, or the empty state.
          Height is pinned to `lockedHeight` while editing so the card keeps its
          size (the textarea scrolls internally instead of growing the card). */}
      <div
        ref={bodyRef}
        className={`min-w-0 bg-white ${
          editing ? "flex-none overflow-hidden" : "flex-1 overflow-auto"
        }`}
        style={{
          height:
            editing && lockedHeight !== null ? `${lockedHeight}px` : undefined,
          minHeight: NOTE_BODY_MIN_H,
          maxHeight: editing ? undefined : NOTE_BODY_MAX_H,
        }}
      >
        {editing ? (
          <Textarea
            ref={textareaRef}
            value={draft ?? ""}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") exitEditing();
            }}
            autoFocus
            placeholder={t("dashboards.note.placeholder")}
            aria-label={t("dashboards.note.editor")}
            className={`resize-none h-full w-full p-[20px] border-0 rounded-none text-[14px] leading-[1.5] text-[#131619] shadow-none focus-visible:ring-0 ${
              lockedHeight !== null ? "" : "min-h-[160px]"
            }`}
          />
        ) : text ? (
          <DashboardTextWidget text={text} />
        ) : (
          <div className="min-h-[160px] h-full flex items-center justify-center flex-col gap-1 text-muted-foreground px-6 text-center">
            <p className="text-sm">
              {placeholder ?? t("dashboards.widget.placeholder.emptyNote")}
            </p>
            {isOwner && (
              <p className="text-xs">{t("dashboards.note.emptyHint")}</p>
            )}
          </div>
        )}
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogPopup className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("dashboards.note.remove.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("dashboards.note.remove.body")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="outline" size="sm" />}>
              {t("dashboards.action.cancel")}
            </AlertDialogClose>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                setConfirmOpen(false);
                onRemove();
              }}
            >
              {t("dashboards.action.remove")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}

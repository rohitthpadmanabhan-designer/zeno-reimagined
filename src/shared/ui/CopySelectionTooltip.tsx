import { CopyIcon, SparkleIcon } from "@phosphor-icons/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { useCopyToClipboard } from "@/src/shared/lib/hooks/use-copy-to-clipboard";

interface CopySelectionTooltipProps {
  children: React.ReactNode;
  /** Optional: limit tooltip to render only when true */
  enabled?: boolean;
  /** Message shown inside the tooltip */
  notice?: string;
}

/**
 * Wrap content with a listener that surfaces a tooltip when the user selects text.
 * The tooltip includes a notice about AI-generated content and a Copy button
 * that copies the current selection to the clipboard.
 */
export default function CopySelectionTooltip({
  children,
  enabled = true,
  notice = "This is AI-generated text. Please verify before using it in your work.",
}: CopySelectionTooltipProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [selectedText, setSelectedText] = useState("");
  const { copyToClipboard } = useCopyToClipboard();
  const [position, setPosition] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });
  const isTouchingRef = useRef(false);

  const isSelectionInside = useCallback(
    (root: HTMLElement, sel: Selection | null) => {
      if (!sel || sel.rangeCount === 0) return false;
      const range = sel.getRangeAt(0);
      const commonAncestor = range.commonAncestorContainer as Node;
      return root.contains(
        commonAncestor.nodeType === Node.ELEMENT_NODE
          ? (commonAncestor as Element)
          : (commonAncestor.parentElement as Element)
      );
    },
    []
  );

  const updateFromSelection = useCallback(() => {
    if (!enabled) return;
    const root = containerRef.current;
    if (!root) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      setVisible(false);
      return;
    }
    // Ensure selection is inside our container and not inside inputs/textareas
    if (!isSelectionInside(root, sel)) {
      setVisible(false);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      setVisible(false);
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const tooltipHeight = tooltipRef.current?.offsetHeight || 0;
    const gap = 8; // space between selection and tooltip
    const top =
      rect.top - rootRect.top - (tooltipHeight > 0 ? tooltipHeight + gap : 48);
    // Center horizontally within the container; clamp with 8px padding
    const containerWidth = rootRect.width;
    const estimatedWidth = tooltipRef.current?.offsetWidth || 320; // fallback before first paint
    const centeredLeft = Math.max(
      8,
      Math.min(
        containerWidth - estimatedWidth - 8,
        (containerWidth - estimatedWidth) / 2
      )
    );
    setPosition({ top, left: centeredLeft });
    setSelectedText(sel.toString());
    setVisible(true);
    // After first paint, re-center using the actual measured width
    requestAnimationFrame(() => {
      const realWidth = tooltipRef.current?.offsetWidth;
      const currentRoot = containerRef.current;
      if (!realWidth || !currentRoot) return;
      const cw = currentRoot.getBoundingClientRect().width;
      const left = Math.max(
        8,
        Math.min(cw - realWidth - 8, (cw - realWidth) / 2)
      );
      setPosition((prev) => ({ ...prev, left }));
    });
  }, [enabled, isSelectionInside]);

  useEffect(() => {
    const onScroll = () => setVisible(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (!visible) return;
      if (
        (e.metaKey || e.ctrlKey) &&
        (e.key === "c" || e.key === "C" || e.code === "KeyC")
      ) {
        // Dismiss tooltip but do not interfere with native copy
        const root = containerRef.current;
        const sel = window.getSelection();
        if (root && isSelectionInside(root, sel)) setVisible(false);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as Node | null;
      if (
        containerRef.current &&
        target &&
        containerRef.current.contains(target)
      ) {
        isTouchingRef.current = true;
        setVisible(false);
      }
    };
    const onTouchEnd = () => {
      if (!isTouchingRef.current) return;
      isTouchingRef.current = false;
      setTimeout(() => updateFromSelection(), 50);
    };
    document.addEventListener("selectionchange", updateFromSelection);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("touchstart", onTouchStart, true);
    document.addEventListener("touchend", onTouchEnd, true);
    return () => {
      document.removeEventListener("selectionchange", updateFromSelection);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("touchstart", onTouchStart, true);
      document.removeEventListener("touchend", onTouchEnd, true);
    };
  }, [updateFromSelection, isSelectionInside, visible]);

  const handleCopy = () => {
    copyToClipboard(selectedText);
    setVisible(false);
  };

  return (
    <div ref={containerRef} className="relative select-text">
      {children}
      {enabled && visible && (
        <div
          ref={tooltipRef}
          className="absolute z-50 max-w-[calc(100%-16px)] rounded-md border border-border bg-background p-2.5 text-foreground shadow-md md:max-w-[560px]"
          style={{ top: `${position.top}px`, left: `${position.left}px` }}
        >
          <div className="flex items-center gap-2">
            <SparkleIcon
              weight="fill"
              className="size-4 shrink-0 text-[var(--zeno-secondary-500)]"
            />
            <p className="flex-1 text-xs">{notice}</p>
            <Button
              size="xs"
              variant="default"
              onClick={handleCopy}
              className="inline-flex gap-1"
            >
              <CopyIcon />
              Copy
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

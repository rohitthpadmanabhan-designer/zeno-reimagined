"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseCopyToClipboardProps {
  timeout?: number;
  onCopy?: () => void;
}

export function useCopyToClipboard({
  timeout = 2000,
  onCopy,
}: UseCopyToClipboardProps = {}) {
  const [isCopied, setIsCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const copyToClipboard = useCallback(
    (value: string) => {
      if (typeof window === "undefined" || !value) return;

      const markCopied = () => {
        setIsCopied(true);
        onCopy?.();
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        if (timeout > 0) {
          timeoutRef.current = setTimeout(() => setIsCopied(false), timeout);
        }
      };

      const clipboard = navigator.clipboard; // eslint-disable-line no-restricted-properties
      if (clipboard?.writeText) {
        clipboard.writeText(value).then(markCopied, () => {});
        return;
      }

      const el = document.createElement("textarea");
      el.value = value;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
        markCopied();
      } finally {
        el.remove();
      }
    },
    [onCopy, timeout]
  );

  return { isCopied, copyToClipboard };
}

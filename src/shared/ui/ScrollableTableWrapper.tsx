import { useRef, useState, useEffect, useCallback } from "react";

interface ScrollableTableWrapperProps {
  children: React.ReactNode;
}

/**
 * Wraps a table in a horizontally scrollable container that shows
 * gradient fade indicators on the left/right edges when content
 * overflows, giving users a visual cue that they can scroll.
 */
export default function ScrollableTableWrapper({
  children,
}: ScrollableTableWrapperProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const tolerance = 2; // account for sub-pixel rounding
    setCanScrollLeft(el.scrollLeft > tolerance);
    setCanScrollRight(
      el.scrollLeft + el.clientWidth < el.scrollWidth - tolerance
    );
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    checkScroll();

    el.addEventListener("scroll", checkScroll, { passive: true });
    const observer = new ResizeObserver(checkScroll);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", checkScroll);
      observer.disconnect();
    };
  }, [checkScroll]);

  return (
    <div className="relative max-w-full">
      {/* Left fade */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-1 w-8 bg-gradient-to-r from-background to-transparent" />
      )}
      {/* Right fade */}
      {canScrollRight && (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-1 w-8 bg-gradient-to-l from-background to-transparent" />
      )}
      <div ref={scrollRef} className="max-w-full overflow-x-auto">
        {children}
      </div>
    </div>
  );
}

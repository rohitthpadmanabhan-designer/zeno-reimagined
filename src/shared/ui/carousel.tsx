"use client";

import * as React from "react";
import { cn } from "@/src/shared/lib/cn";

interface CarouselContextValue {
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  slideCount: number;
  slidesPerMove: number;
  itemGroupRef: React.RefObject<HTMLDivElement | null>;
  scrollByDirection: (direction: -1 | 1) => void;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

function useCarouselContext() {
  const ctx = React.useContext(CarouselContext);
  if (!ctx) {
    throw new Error("Carousel components must be used within Carousel.Root");
  }
  return ctx;
}

interface CarouselRootProps extends React.HTMLAttributes<HTMLDivElement> {
  slideCount: number;
  slidesPerPage?: number;
  slidesPerMove?: number;
  defaultPage?: number;
  spacing?: string;
}

const CarouselRoot = React.forwardRef<HTMLDivElement, CarouselRootProps>(
  function CarouselRoot(
    {
      children,
      className,
      slideCount,
      slidesPerMove = 1,
      defaultPage = 0,
      slidesPerPage: _slidesPerPage,
      spacing: _spacing,
      ...rest
    },
    ref
  ) {
    const [page, setPage] = React.useState(defaultPage);
    const itemGroupRef = React.useRef<HTMLDivElement | null>(null);

    const scrollByDirection = React.useCallback(
      (direction: -1 | 1) => {
        const container = itemGroupRef.current;
        if (container) {
          const firstChild = container.firstElementChild as HTMLElement | null;
          const step = firstChild
            ? firstChild.offsetWidth + 16
            : container.clientWidth;
          container.scrollBy({
            left: direction * step * slidesPerMove,
            behavior: "smooth",
          });
        }
        setPage((prev) =>
          Math.max(
            0,
            Math.min(slideCount - 1, prev + direction * slidesPerMove)
          )
        );
      },
      [slideCount, slidesPerMove]
    );

    const value = React.useMemo(
      () => ({
        page,
        setPage,
        slideCount,
        slidesPerMove,
        itemGroupRef,
        scrollByDirection,
      }),
      [page, slideCount, slidesPerMove, scrollByDirection]
    );

    return (
      <CarouselContext.Provider value={value}>
        <div ref={ref} className={cn("relative", className)} {...rest}>
          {children}
        </div>
      </CarouselContext.Provider>
    );
  }
);

const CarouselControl = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CarouselControl({ className, ...rest }, ref) {
  return <div ref={ref} className={cn(className)} {...rest} />;
});

interface CarouselTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

const CarouselPrevTrigger = React.forwardRef<
  HTMLButtonElement,
  CarouselTriggerProps
>(function CarouselPrevTrigger({ asChild, children, onClick, ...rest }, ref) {
  const { scrollByDirection } = useCarouselContext();
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    scrollByDirection(-1);
    onClick?.(e);
  };

  if (asChild && React.isValidElement<Record<string, unknown>>(children)) {
    return React.cloneElement(children, {
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        scrollByDirection(-1);
        const childOnClick = children.props.onClick as
          | ((ev: React.MouseEvent<HTMLButtonElement>) => void)
          | undefined;
        childOnClick?.(e);
      },
    });
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Previous slide"
      onClick={handleClick}
      {...rest}
    >
      {children}
    </button>
  );
});

const CarouselNextTrigger = React.forwardRef<
  HTMLButtonElement,
  CarouselTriggerProps
>(function CarouselNextTrigger({ asChild, children, onClick, ...rest }, ref) {
  const { scrollByDirection } = useCarouselContext();
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    scrollByDirection(1);
    onClick?.(e);
  };

  if (asChild && React.isValidElement<Record<string, unknown>>(children)) {
    return React.cloneElement(children, {
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        scrollByDirection(1);
        const childOnClick = children.props.onClick as
          | ((ev: React.MouseEvent<HTMLButtonElement>) => void)
          | undefined;
        childOnClick?.(e);
      },
    });
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Next slide"
      onClick={handleClick}
      {...rest}
    >
      {children}
    </button>
  );
});

const CarouselItemGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CarouselItemGroup({ className, ...rest }, ref) {
  const { itemGroupRef } = useCarouselContext();
  return (
    <div
      ref={(node) => {
        itemGroupRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn(
        "flex w-full gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
      {...rest}
    />
  );
});

interface CarouselItemProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number;
}

const CarouselItem = React.forwardRef<HTMLDivElement, CarouselItemProps>(
  function CarouselItem({ className, index: _index, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cn("shrink-0 snap-start", className)}
        {...rest}
      />
    );
  }
);

const CarouselIndicatorGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CarouselIndicatorGroup({ className, ...rest }, ref) {
  return (
    <div
      ref={ref}
      className={cn("flex items-center justify-center gap-2", className)}
      {...rest}
    />
  );
});

interface CarouselIndicatorProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  index: number;
}

const CarouselIndicator = React.forwardRef<
  HTMLButtonElement,
  CarouselIndicatorProps
>(function CarouselIndicator({ className, index, onClick, ...rest }, ref) {
  const { page, setPage } = useCarouselContext();
  return (
    <button
      ref={ref}
      type="button"
      data-current={page === index ? "" : undefined}
      onClick={(e) => {
        setPage(index);
        onClick?.(e);
      }}
      className={cn(
        "size-2 rounded-full bg-muted-foreground/40 data-[current]:bg-primary",
        className
      )}
      {...rest}
    />
  );
});

export const Carousel = {
  Root: CarouselRoot,
  Control: CarouselControl,
  PrevTrigger: CarouselPrevTrigger,
  NextTrigger: CarouselNextTrigger,
  ItemGroup: CarouselItemGroup,
  Item: CarouselItem,
  IndicatorGroup: CarouselIndicatorGroup,
  Indicator: CarouselIndicator,
};

import { useRef, useEffect, useState } from "react";

const MARQUEE_SPEED = 40;

type PromptMarqueeProps = {
  prompts: string[];
};

function renderPromptBoxes(prompts: string[]) {
  return Array(2)
    .fill(prompts)
    .flat()
    .map((prompt, i) => (
      <div
        key={i}
        data-marquee-item
        className="max-w-[19rem] shrink-0 cursor-pointer rounded-md bg-[var(--zeno-secondary-100)] p-3 text-sm text-foreground shadow-xs transition-opacity hover:!opacity-100"
      >
        {prompt}
      </div>
    ));
}

function renderMarqueeRow({
  prompts,
  animationName,
  animationDuration,
  sliderWidth,
  direction,
  sliderRef,
}: {
  prompts: string[];
  animationName: string;
  animationDuration: string;
  sliderWidth: number;
  direction: "left" | "right";
  sliderRef?: React.Ref<HTMLDivElement>;
}) {
  const style = (
    direction === "left"
      ? {
          "--start-x": "0px",
          "--end-x": `-${sliderWidth}px`,
        }
      : {
          "--start-x": `-${sliderWidth}px`,
          "--end-x": "0px",
        }
  ) as React.CSSProperties;

  return (
    <div
      className="flex gap-4 hover:[animation-play-state:paused] hover:[&>*]:opacity-60"
      style={{
        ...style,
        animationName,
        animationDuration,
        animationTimingFunction: "linear",
        animationIterationCount: "infinite",
      }}
      ref={sliderRef}
    >
      {renderPromptBoxes(prompts)}
    </div>
  );
}

function PromptMarquee({ prompts }: PromptMarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [sliderWidth, setSliderWidth] = useState(0);
  const [animationDuration, setAnimationDuration] = useState("30s");

  useEffect(() => {
    if (sliderRef.current && containerRef.current) {
      const slider = sliderRef.current;
      const promptBoxes = slider.querySelectorAll("[data-marquee-item]");
      let width = 0;
      for (let i = 0; i < promptBoxes.length / 2; i++) {
        width += (promptBoxes[i] as HTMLElement).offsetWidth + 16; // 16px = gap-4
      }
      setSliderWidth(width);
      setAnimationDuration(`${width / MARQUEE_SPEED}s`);
    }
  }, [prompts.length]);

  return (
    <div
      className="flex flex-col gap-4 overflow-hidden border-b border-border py-8"
      ref={containerRef}
    >
      {renderMarqueeRow({
        prompts,
        animationName: "dynamicSlideLeft",
        animationDuration,
        sliderWidth,
        direction: "left",
        sliderRef,
      })}
      {renderMarqueeRow({
        prompts,
        animationName: "dynamicSlideRight",
        animationDuration,
        sliderWidth,
        direction: "right",
      })}
    </div>
  );
}

export default PromptMarquee;

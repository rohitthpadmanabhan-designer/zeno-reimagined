import { Carousel } from "@/src/shared/ui/carousel";
import { Button } from "@/src/shared/ui/coss/button";
import { CaretRightIcon, CaretLeftIcon } from "@phosphor-icons/react";
import { Link } from "@/src/shared/lib/router";

const LANDING_PAGE_VERSION = import.meta.env.NEXT_PUBLIC_LANDING_PAGE_VERSION;
const SUPPORT_TABS = [
  {
    title: "Track the vegetation disturbances that matter most",
    content:
      "View near real-time disturbance alerts anywhere in the world and filter by type, such as wildfire, conversion or flooding, to focus on the events most relevant to your project or region.",
    image: "/carousel-1.png",
  },
  {
    title: "Understand changes to natural ecosystems",
    content:
      "Identify remaining natural lands in your area of interest and track alerts that flag likely conversion to agriculture, mining, or urban expansion, critical for meeting conservation and compliance goals.",
    image: "/carousel-2.png",
  },
  {
    title: "Monitor grassland health and conversion",
    content:
      "See how grasslands are changing over time, whether due to degradation or conversion, and assess likely causes, supporting sustainable agriculture and land-use planning.",
    image: "/carousel-3.png",
  },
  {
    title: "Assess land cover change",
    content:
      "Get a clear snapshot of land cover anywhere on Earth and see how it has shifted over the past decade, helping you evaluate ecosystem trends and land-use trade-offs.",
    image: "/carousel-4.png",
  },
  {
    title: "Analyze drivers of forest change",
    content:
      "Pinpoint the causes of tree cover loss, from commodity production to wildfire, and quickly understand the pressures shaping forests in your region.",
    image: "/carousel-5.png",
  },
];

export default function SupportWorkTabsSection() {
  return (
    <section
      className="py-14 md:py-24 md:pb-28"
      style={{
        background:
          "linear-gradient(0deg, rgba(0, 0, 0, 0.10) 0%, rgba(0, 0, 0, 0.64) 85%), url(/landing-bg-image2.webp) lightgray 50% / cover no-repeat",
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col px-4 md:px-6">
        <div className="mx-auto max-w-2xl rounded-md text-center text-white">
          <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
            See how monitoring intelligence can support your work
          </h2>
          <p className="mt-3 mb-4 text-base">
            Horizon makes advanced monitoring data easy to use,
            <br />
            so you can make smarter, faster decisions for people and the planet.
          </p>
        </div>
        <div className="mx-auto mt-8 w-full max-w-5xl md:mt-10">
          <Carousel.Root
            slideCount={SUPPORT_TABS.length}
            slidesPerMove={1}
            className="relative"
          >
            <Carousel.Control className="absolute -left-4 top-1/2 z-[2] -translate-y-1/2 md:-left-16">
              <Carousel.PrevTrigger asChild>
                <Button
                  size="icon-lg"
                  variant="outline"
                  className="rounded-full bg-background/90 shadow-md"
                  aria-label="Previous slide"
                >
                  <CaretLeftIcon weight="bold" />
                </Button>
              </Carousel.PrevTrigger>
            </Carousel.Control>
            <Carousel.ItemGroup>
              {SUPPORT_TABS.map((card, idx) => (
                <Carousel.Item
                  key={idx}
                  index={idx}
                  className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
                >
                  <div className="flex h-full flex-col items-stretch gap-4 rounded-lg bg-secondary/40 p-4 backdrop-blur-xs">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full rounded-md object-cover"
                    />
                    <p className="m-0 min-h-[3em] text-lg font-semibold leading-snug">
                      {card.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {card.content}
                    </p>
                  </div>
                </Carousel.Item>
              ))}
            </Carousel.ItemGroup>
            <Carousel.Control className="absolute -right-4 top-1/2 z-[2] -translate-y-1/2 md:-right-16">
              <Carousel.NextTrigger asChild>
                <Button
                  size="icon-lg"
                  variant="outline"
                  className="rounded-full bg-background/90 shadow-md"
                  aria-label="Next slide"
                >
                  <CaretRightIcon weight="bold" />
                </Button>
              </Carousel.NextTrigger>
            </Carousel.Control>
          </Carousel.Root>
        </div>
        {LANDING_PAGE_VERSION !== "closed" && (
          <div className="mx-auto mt-8 w-full max-w-5xl md:mt-10">
            <div className="flex flex-col items-start justify-between gap-3 rounded-xl bg-background px-5 py-4 md:flex-row md:items-center">
              <p className="text-base font-semibold">
                How will you use monitoring intelligence?
              </p>
              <Button
                render={
                  <Link href="/app">
                    Explore the preview
                    <CaretRightIcon weight="bold" />
                  </Link>
                }
                variant="default"
                className="rounded-lg"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

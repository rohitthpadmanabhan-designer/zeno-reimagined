import { Carousel } from "@/src/shared/ui/carousel";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Card,
  CardDescription,
  CardPanel,
  CardTitle,
} from "@/src/shared/ui/coss/card";
import { Link } from "@/src/shared/lib/router";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

const POSTS = [
  {
    title:
      "New Global Data Provides the Best View Yet of Vegetation Height Outside of Forests",
    date: "September 5, 2025",
    image:
      "https://www.datocms-assets.com/135908/1756848110-paramo_colombia_3.jpeg?auto=compress,format,enhance",
    url: "https://landcarbonlab.org/insights/global-short-vegetation-height-outside-forest/",
  },
  {
    title:
      "Tracking the Health of Earth’s Ecosystems with New Global Productivity Data",
    date: "August 21, 2025",
    image:
      "https://www.datocms-assets.com/135908/1755789098-screenshot-2025-08-21-105942.png?auto=compress,format,enhance",
    url: "https://landcarbonlab.org/insights/global-productivity-data-ecosystem-health/",
  },
  {
    title:
      "How UNESCO is Using Emissions Data to Help Safeguard World Heritage Forest Carbon Sinks",
    date: "July 8, 2025",
    image:
      "https://www.datocms-assets.com/135908/1751919792-noelkempffmercado-2-morten-ross.jpg?auto=compress,format,enhance",
    url: "https://landcarbonlab.org/insights/unesco-emissions-data-world-heritage-forest-carbon-sinks/",
  },
  {
    title:
      "A New Satellite Data App Supports Better Monitoring of European Forests",
    date: "June 30, 2025",
    image:
      "https://www.datocms-assets.com/135908/1750706456-screenshot-2025-06-23-152038.png?auto=compress,format,enhance",
    url: "https://landcarbonlab.org/insights/satellite-data-app-monitoring-european-forests/",
  },
  {
    title:
      "World’s Forest Carbon Sink Shrank to its Lowest Point in at Least 2 Decades, Due to Fires and Persistent Deforestation",
    date: "July 24, 2025",
    image:
      "https://www.datocms-assets.com/135908/1753302808-brazil-forest-fire-amazon.jpg?auto=compress,format,enhance",
    url: "https://landcarbonlab.org/insights/forest-carbon-sink-shrinking-fires-deforestation/",
  },
  {
    title:
      "Protecting Naturally Regenerating Forests is a Crucial — and Overlooked — Climate Solution",
    date: "June 24, 2025",
    image:
      "https://www.datocms-assets.com/135908/1743777114-greenfleet-australia_flickr.jpg?auto=compress,format,enhance",
    url: "https://landcarbonlab.org/insights/protecting-secondary-forests-climate-solution/",
  },
];

export default function LatestUpdatesSection() {
  return (
    <section
      id="research"
      className="overflow-x-hidden border-b border-border py-14 md:py-24 md:pb-28"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:gap-10 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Latest updates & research
          </h2>
          <p className="mt-3 mb-4 text-lg text-foreground">
            Horizon serves up the latest breakthroughs in geospatial data from
            the field-leading research and technology partners behind Land &
            Carbon Lab and Global Nature Watch (formerly Global Forest Watch).
          </p>
        </div>
        <div className="mx-auto w-full max-w-5xl">
          <Carousel.Root
            defaultPage={0}
            slideCount={POSTS.length}
            slidesPerMove={1}
            className="relative flex flex-wrap justify-center"
          >
            <Carousel.Control className="relative md:absolute md:-left-8 md:top-[35%] lg:-left-12">
              <Carousel.PrevTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  className="z-[100] rounded-full bg-background shadow-sm"
                  aria-label="Previous post"
                >
                  <CaretLeftIcon weight="bold" />
                </Button>
              </Carousel.PrevTrigger>
            </Carousel.Control>
            <Carousel.ItemGroup className="-order-1 md:order-none">
              {POSTS.map((post, idx) => (
                <Carousel.Item
                  key={idx}
                  index={idx}
                  className="w-full md:w-[calc(50%-0.5rem)]"
                >
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-full"
                  >
                    <Card className="h-full gap-4 rounded-lg border-none bg-transparent shadow-none transition-colors hover:bg-muted/50">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="h-[213px] w-full rounded-lg object-cover md:h-[330px]"
                      />
                      <CardPanel className="p-0">
                        <CardTitle className="mb-2 text-lg">
                          {post.title}
                        </CardTitle>
                        <CardDescription className="uppercase tracking-wider">
                          {post.date}
                        </CardDescription>
                      </CardPanel>
                    </Card>
                  </a>
                </Carousel.Item>
              ))}
            </Carousel.ItemGroup>
            <Carousel.Control className="relative pl-8 md:absolute md:-right-8 md:top-[35%] md:pl-0 lg:-right-12">
              <Carousel.NextTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  className="z-[100] rounded-full bg-background shadow-sm"
                  aria-label="Next post"
                >
                  <CaretRightIcon weight="bold" />
                </Button>
              </Carousel.NextTrigger>
            </Carousel.Control>
          </Carousel.Root>
        </div>
        <div className="mx-auto w-full max-w-5xl">
          <div className="flex flex-col items-stretch justify-between gap-4 rounded-md bg-muted p-4 md:flex-row md:items-center">
            <p className="text-xl font-semibold">
              Learn more about our data and research
            </p>
            <Button
              render={
                <Link
                  href="https://landcarbonlab.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit Land & Carbon Lab
                </Link>
              }
              variant="default"
              className="rounded-lg md:ml-auto"
            />
            <Button
              render={
                <Link
                  href="https://www.globalnaturewatch.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit Global Nature Watch
                </Link>
              }
              variant="default"
              className="rounded-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

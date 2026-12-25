import { CaretRightIcon } from "@phosphor-icons/react";
import { Link } from "@/src/shared/lib/router";
import { Button } from "@/src/shared/ui/coss/button";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/src/shared/ui/coss/tabs";

const LANDING_PAGE_VERSION = import.meta.env.NEXT_PUBLIC_LANDING_PAGE_VERSION;

const FEATURE_TABS = [
  {
    value: "feature-tab-1",
    label: "Explore peer-reviewed data with an AI assistant",
    description:
      "Ask a question in plain language and our assistant will suggest the most useful available datasets and analyses for your work.",
    caption: "Quickly find the most relevant data for your work.",
    image: "/feature-tab-1.webp",
  },
  {
    value: "feature-tab-2",
    label: "Tailored answers to your context",
    description:
      "Explore how Horizon's assistant can shape responses to your needs, from comparing regions to highlighting local patterns that may be most relevant to your work.",
    caption: "Shape responses to your needs.",
    image: "/feature-tab-2.webp",
  },
  {
    value: "feature-tab-3",
    label: "Insights you can act on",
    description:
      "Horizon's assistant helps translate analyses into clear takeaways. It offers a starting point for reports, policies or field decisions while opening the door to dive deeper.",
    caption: "Generate clear takeaways from complex data.",
    image: "/feature-tab-3.webp",
  },
];

export default function FeaturesTabsSection() {
  return (
    <section className="border-b border-border py-14 md:py-24 md:pb-28">
      <div id="use-cases" className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Get answers to your toughest questions about landscapes, backed by
            data
          </h2>
          <p className="mt-4 text-lg text-foreground">
            Global Nature Watch Horizon is testing new ways to make geospatial
            information easier to use. Try asking in plain language and explore
            the insights it can provide.
          </p>
          {LANDING_PAGE_VERSION !== "closed" && (
            <Button
              render={
                <Link href="/app">
                  Explore the preview
                  <CaretRightIcon weight="bold" />
                </Link>
              }
              variant="default"
              className="mt-4 rounded-lg"
            />
          )}
        </div>
        <div className="mx-auto mt-12 max-w-5xl">
          <Tabs
            orientation="vertical"
            defaultValue="feature-tab-1"
            className="flex flex-col gap-8 md:flex-row"
          >
            <TabsList
              variant="underline"
              className="flex-col items-stretch gap-6 bg-transparent p-0"
            >
              {FEATURE_TABS.map((tab) => (
                <TabsTab
                  key={tab.value}
                  value={tab.value}
                  className="group relative flex h-auto max-w-sm flex-col items-start justify-start border-l-2 border-muted bg-transparent py-2 pl-4 text-left whitespace-normal data-active:border-primary data-active:bg-transparent data-active:shadow-none [&>*:not(:first-child)]:hidden data-active:[&>*]:block"
                >
                  <h3 className="mb-0 text-lg font-semibold">{tab.label}</h3>
                  <p className="mt-1 font-normal text-muted-foreground">
                    {tab.description}
                  </p>
                </TabsTab>
              ))}
            </TabsList>
            {FEATURE_TABS.map((tab) => (
              <TabsPanel
                key={tab.value}
                value={tab.value}
                className="flex max-w-2xl flex-col items-center gap-4"
              >
                <img
                  src={tab.image}
                  alt={tab.label}
                  className="w-full rounded-lg"
                />
                <figcaption className="text-center text-xs text-muted-foreground">
                  {tab.caption}
                </figcaption>
              </TabsPanel>
            ))}
          </Tabs>
        </div>
      </div>
    </section>
  );
}

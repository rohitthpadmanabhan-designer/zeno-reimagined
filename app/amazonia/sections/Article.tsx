import SectionEyebrow from "./SectionEyebrow";
import ExampleCards from "./ExampleCards";

const bodyTextClass =
  "m-0 mb-[22px] text-[18px] leading-[1.72] text-muted-foreground";

export default function Article() {
  return (
    <section className="mx-auto max-w-[1100px] px-6 md:px-8">
      <article className="mx-auto max-w-[720px] pt-[64px]">
        <p className={bodyTextClass}>
          In Ecuador&rsquo;s Yasuní Biosphere Reserve,{" "}
          <a
            href="https://news.mongabay.com/2024/05/bird-populations-are-mysteriously-declining-at-an-amazon-park-in-ecuador-beyond/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline decoration-dotted hover:text-primary/80"
          >
            scientists have documented
          </a>{" "}
          a steep decline in insect-eating birds, even in forests that appear
          protected and intact. Are similar declines happening elsewhere? Are
          other species affected? And what is driving the change?
        </p>
        <p className={bodyTextClass}>
          The Amazon is one of the most biodiverse regions on Earth, home to
          jaguars, monkeys, macaws, millions of insects and countless other
          species. Yet the people working to understand, manage and conserve the
          region lack timely information about how wildlife and ecosystems are
          changing. While biodiversity monitoring has traditionally relied on
          localized research projects and site-specific studies, these efforts
          often use different methodologies, cover limited areas and depend on
          short-term funding. As a result, decision-makers rarely have a
          complete or timely picture of wildlife trends and ecosystem health
          across the Amazon.
        </p>

        <SectionEyebrow
          eyebrow="The opportunity"
          heading="A new opportunity for biodiversity monitoring"
        />
        <p className={bodyTextClass}>
          Recent advances in technology have created new opportunities to
          understand nature at unprecedented scales. Earth observation systems,
          camera traps, bioacoustic sensors and environmental DNA (eDNA) can
          generate more information about ecosystems than ever before. Improved
          connectivity and cloud computing make it possible to collect and
          analyze data from even the most remote locations in near-real-time.
        </p>
        <p className={bodyTextClass}>
          At the same time, advances in AI are making it possible to bring these
          different sources of information together. By combining satellite
          observations with data collected on the ground, AI can help reveal
          patterns, trends and changes that would be impossible to detect from
          any single data source alone. Meanwhile, Amazonian conservation
          organizations, research institutes and Indigenous and rural
          communities are increasingly well-positioned to lead and manage these
          systems.
        </p>

        <SectionEyebrow
          eyebrow="The system"
          heading="Making biodiversity intelligence actionable"
        />
        <p className={bodyTextClass}>
          Amazon.ia is building a Pan-Amazonian biodiversity observatory and
          intelligence system designed to generate actionable biodiversity
          intelligence across the biome. The project will connect a network of
          monitoring sites across diverse ecosystems and combine data from
          satellites, camera traps, acoustic sensors and eDNA into a shared
          analytical framework. Rather than simply collecting more data,
          Amazon.ia aims to transform available information into insights that
          support real-world decisions — for example:
        </p>
      </article>

      <div className="mt-[8px]">
        <ExampleCards />
      </div>

      <article className="mx-auto max-w-[720px] pt-[32px]">
        <p className={bodyTextClass}>
          By building locally owned infrastructure, analytical capacity and
          decision-support tools, Amazon.ia aims to make biodiversity
          intelligence as accessible and actionable as forest monitoring is
          today — helping governments, Indigenous and rural communities,
          researchers, conservation organizations and other stakeholders across
          the Amazon better understand, manage and protect one of the
          world&rsquo;s most important ecosystems and its wildlife.
        </p>

        <SectionEyebrow
          eyebrow="Open access"
          heading="Open access through Global Nature Watch"
        />
        <p className="m-0 mb-[8px] text-[18px] leading-[1.72] text-muted-foreground">
          Amazon.ia&rsquo;s data and insights will be available through Global
          Nature Watch (GNW) as part of our mission to provide open access to
          the best available data and tools to help people everywhere protect
          and restore nature. The data and insights will be openly accessible on
          Horizon, GNW&rsquo;s AI-driven platform currently in preview.
        </p>
      </article>
    </section>
  );
}

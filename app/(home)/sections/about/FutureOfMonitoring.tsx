export default function FutureOfMonitoringSection() {
  return (
    <section
      id="about"
      className="border-b border-border py-14 md:py-24 md:pb-28"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:gap-14 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            About Global Nature Watch Horizon
          </h2>
          <p className="mt-4 mb-4 text-lg text-foreground">
            We&apos;re making environmental geospatial data faster, more
            accessible and easier to use for everyone working to protect and
            restore nature.
          </p>
        </div>
        <div className="mx-auto flex max-w-5xl">
          <p className="mb-4 text-lg">
            <b>We know that monitoring works.</b> Global Nature Watch (formerly
            Global Forest Watch) has helped transform how the world monitors
            forests, putting timely, open data into the hands of users
            worldwide. Horizon builds on that foundation — bringing together
            research from Land & Carbon Lab and Global Nature Watch in an
            experimental, open, AI-powered system that expands monitoring beyond
            forests to include other ecosystems and land dynamics. Anyone
            working to protect, restore or sustainably manage land can explore
            change happening across Earth by asking questions in plain language
            and receiving responses supported by satellite imagery, maps,
            statistics and context.
          </p>
        </div>
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-14">
          <div className="flex flex-col-reverse items-center gap-10 md:flex-row md:gap-16">
            <div className="max-w-lg">
              <h3 className="mb-2 text-xl font-semibold md:text-2xl">
                Cutting-edge data
              </h3>
              <p className="mb-4 text-lg">
                We tackle the hardest challenges in monitoring nature, providing
                globally consistent data built by some of the world&rsquo;s most
                talented experts. Our data is designed to empower real-world
                action, today and into the future.
              </p>
            </div>
            <div className="relative h-72 w-full">
              {/* Images in the "Cuting edge data" section will animate in from container sides */}
              <div className="absolute top-0.5 h-[121px] w-[201px] overflow-hidden rounded-md">
                <img
                  src="/fm-1a.webp"
                  alt="image of a field"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
              <div className="absolute top-1/4 right-0 h-[127px] w-[178px] overflow-hidden rounded-md">
                <img
                  src="/fm-1b.webp"
                  alt="image of a field"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
              <div className="absolute bottom-[5%] left-[15%] h-[124px] w-[172px] overflow-hidden rounded-md">
                <img
                  src="/fm-1c.webp"
                  alt="image of a field"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col-reverse items-center gap-10 md:flex-row md:gap-16">
            <div className="max-w-lg">
              <h3 className="mb-2 text-xl font-semibold md:text-2xl">
                Monitoring intelligence
              </h3>
              <p className="mb-4 text-lg">
                With so much geospatial data available, it can be hard to know
                where to start. Horizon places the power of a personal
                geospatial assistant in your pocket. AI trained on peer-reviewed
                datasets helps both experts and newcomers navigate, analyze and
                apply insights.
              </p>
            </div>
            <div className="relative h-72 w-full">
              {/* Chat window items slide in from sides */}
              <div className="absolute top-[20%] z-10 max-w-[172px] rounded-sm bg-secondary p-1.5 text-[10px] shadow-sm">
                Identify disturbances in my project portfolio
              </div>
              <div className="absolute top-1/2 right-0 z-10 max-w-[172px] rounded-sm bg-secondary p-1.5 text-[10px] shadow-sm">
                Show me high priority areas for agroforesty projects
              </div>
              <div className="relative left-1/2 h-[280px] w-[136px] -translate-x-1/2">
                <img
                  src="/fm-2.webp"
                  alt="Smartphone mockup of monitoring application"
                  className="absolute inset-0 h-full w-full object-cover object-[80%]"
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col-reverse items-center gap-10 md:flex-row md:gap-16">
            <div className="max-w-lg">
              <h3 className="mb-2 text-xl font-semibold md:text-2xl">
                Interoperable technology (coming soon)
              </h3>
              <p className="mb-4 text-lg">
                We believe the future of monitoring is open, scalable and
                integrative. That&apos;s why Horizon will be able to connect
                with your own systems, extending the power of your data.
              </p>
            </div>
            <div className="relative grid h-56 w-full place-content-center md:h-68">
              <img
                src="/integrations.svg"
                alt="Global Nature Watch Horizon integrations"
                className="absolute inset-0 left-1/2 h-full w-full -translate-x-1/2 object-[80%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

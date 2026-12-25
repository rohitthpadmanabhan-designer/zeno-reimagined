const HOW_STEPS = [
  {
    title: "Processing your intent",
    description:
      "When you ask Horizon a question, our system of agents work together to understand your request and deliver the most accurate, relevant answers.",
    images: [
      {
        src: "/Langchain-logo.svg",
        alt: "Langchain logo",
        className: "w-[80px]",
      },
      { src: "/gemini-icon.svg", alt: "Gemini icon", className: "w-[50px]" },
      {
        src: "/claude-ai-icon.svg",
        alt: "Claude AI icon",
        className: "w-[50px]",
      },
    ],
  },
  {
    title: "Retrieving quality data",
    description:
      "Our data comes via APIs from Global Nature Watch (formerly Global Forest Watch) and Land & Carbon Lab, initiatives powered by contributions from researchers and partners around the globe. This means verifiable data from authoritative sources.",
    images: [
      {
        src: "/GNW_logo_4c.png",
        alt: "GNW logo",
        className: "h-[65px] w-16 max-w-full object-contain",
      },
      { src: "LCL-logo.svg", alt: "LCL logo", className: "max-w-full" },
    ],
  },
  {
    title: "Tuning the AI model's response",
    description:
      "We use Retrieval-Augmented Generation (RAG) to link data retrieved via our trusted APIs with real documentation, methods papers and metadata from our research.",
    images: [
      { src: "/ri_chat-ai-line.svg", alt: "AI icon", className: "max-w-full" },
    ],
  },
  {
    title: "Returning a response",
    description:
      "Our agents create summaries of spatial data, search through datasets, and explain insights clearly in your own language.",
    images: [
      {
        src: "/HIW-Brazil-Widget.png",
        alt: "Brazil widget example",
        className: "max-w-full",
      },
    ],
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="technology"
      className="flex flex-col gap-8 border-b border-border py-14 md:gap-20 md:py-24 md:pb-28"
    >
      <div className="mx-auto max-w-2xl px-4 text-center">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
          How it works
        </h2>
      </div>
      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-28 overflow-hidden px-4 md:gap-20">
        <div className="z-50 flex flex-col-reverse items-center gap-0 rounded-lg bg-muted p-6 md:flex-row md:gap-6 md:bg-transparent md:p-0">
          <div className="h-0 w-full max-w-lg text-center md:text-left" />
          <div className="z-[100] mx-auto max-w-xs rounded-lg bg-muted p-0 text-center md:p-6">
            Where are the most disturbances to nature happening now?
          </div>
        </div>
        {HOW_STEPS.map((step, index) => (
          <div
            key={index}
            className="z-50 flex flex-col-reverse items-stretch gap-6 rounded-lg bg-muted p-6 md:flex-row md:bg-transparent md:p-0"
          >
            <div
              title={step.title}
              className="max-w-lg text-center md:text-left"
            >
              <p className="text-xl font-semibold md:text-2xl">{step.title}</p>
              <p className="mt-2 text-lg">{step.description}</p>
            </div>
            <div className="z-[100] mx-auto flex shrink-0 flex-col items-center justify-center rounded-lg bg-muted p-6 text-center md:max-w-xs">
              <div className="flex items-center justify-center gap-4">
                {step.images.map((image, i) => (
                  <img
                    key={i}
                    src={image.src}
                    alt={image.alt}
                    className={image.className}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
        {/* Animated line */}
        <div className="absolute left-1/2 z-[1] h-full w-[2px] bg-border md:left-[calc(512px+25%+0.75rem)]" />
      </div>
    </section>
  );
}

import GlobalHeader from "@/app/components/GlobalHeader";

export default function Hero() {
  return (
    <section
      className="relative bg-[#0B1A14] bg-cover bg-center bg-no-repeat text-white"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(12,36,26,.32) 0%, rgba(16,44,32,.55) 45%, rgba(6,22,16,.9) 100%), url('/amazonia-hero.avif')",
      }}
    >
      <div className="relative z-[3]">
        <GlobalHeader showSectionLinks={false} />
      </div>

      <div className="relative z-[2] mx-auto max-w-[1100px] px-6 pt-16 pb-16 md:px-8 md:pt-[88px] md:pb-[84px]">
        <div className="max-w-[780px]">
          <h1 className="m-0 text-[42px] font-semibold leading-[1.04] tracking-[-0.025em] text-white md:text-[clamp(42px,6.2vw,72px)]">
            Amazon
            <span className="text-[#a3e635]">.ia</span>
            <br />
            <span className="text-[#a3e635]">I</span>
            nteligencia <span className="text-[#a3e635]">A</span>
            mbiental
          </h1>
          <p className="m-0 mt-[26px] max-w-[660px] text-[18px] leading-[1.66] text-white/80">
            Amazon.ia is a groundbreaking initiative that aims to revolutionize
            biodiversity monitoring to strengthen conservation decision-making
            across the Amazon. Harnessing recent breakthroughs in AI, Amazon.ia
            will fuse satellite and ground sensor data to deliver actionable
            biodiversity intelligence at every scale — from individual
            conservation sites to the entire biome.
          </p>
        </div>
      </div>

      <p className="absolute right-4 bottom-[22px] z-[3] m-0 font-mono text-[12px] tracking-[0.02em] text-white/50 md:right-8">
        Last updated July 2026
      </p>
    </section>
  );
}

import SectionEyebrow from "./SectionEyebrow";

const partnerNames = [
  "ALFA",
  "Andes Amazon Fund",
  "Arizona State University (Asner Lab)",
  "Bezos Earth Fund",
  "Conservación Amazónica (ACCA)",
  "Cornell Lab of Ornithology",
  "George Mason University (Luther Lab)",
  "Global Nature Watch",
  "INPA",
  "Instituto de Desenvolvimento Sustentável Mamirauá",
  "Instituto Humboldt",
  "International Barcode of Life (iBOL)",
  "Massachusetts Institute of Technology (Beery Lab)",
  "Microsoft AI for Good Lab",
  "Planet Labs",
  "Smithsonian ForestGEO",
  "Tiputini Biodiversity Station",
  "Universidad San Francisco de Quito (Rivas Lab)",
  "Universitat Politècnica de Catalunya",
  "University of Guelph",
  "Wildlife Conservation Society Bolivia",
  "Wildlife Insights",
  "WildMon",
  "World Resources Institute",
];

export default function Partners() {
  return (
    <section className="mt-[72px] bg-[#0B2218] text-white">
      <div className="mx-auto max-w-[1100px] px-6 pt-[76px] pb-[84px] md:px-8">
        <div className="max-w-[780px]">
          <SectionEyebrow
            eyebrow="The coalition"
            heading="Partners"
            tone="dark"
            myClassName="my-0"
          />
          <p className="m-0 mt-[20px] mb-[14px] text-[17px] leading-[1.7] text-white/80">
            Amazon.ia is launching in 2026 with founding support from the{" "}
            <span className="font-medium text-white">Bezos Earth Fund</span>. It
            brings together a diverse network of partners spanning Amazonian
            research institutions, conservation organizations, leading
            universities and tech companies, national environmental institutes
            and global data and technology platforms. Together, these partners
            are building the locally led infrastructure, scientific capacity,
            decision support and technological innovation needed to generate
            actionable biodiversity intelligence across the Amazon.
          </p>
        </div>

        <div className="mt-[40px] grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-[28px] border-t border-white/30 pt-[8px]">
          {partnerNames.map((name, i) => (
            <div
              key={name}
              className="flex items-baseline gap-[12px] border-b border-white/20 py-[13px]"
            >
              <span className="min-w-[22px] font-mono text-[11px] text-[#a3e635]/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[14.5px] leading-[1.35] text-white/90">
                {name}
              </span>
            </div>
          ))}
        </div>
        <p className="m-0 mt-[26px] text-[14px] text-white/70">
          Additional partners will be announced as the initiative expands.
        </p>
      </div>
    </section>
  );
}

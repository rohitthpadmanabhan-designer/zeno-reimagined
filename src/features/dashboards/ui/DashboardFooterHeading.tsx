/**
 * A footer block's heading (Figma node 3938:11841): an italic title, then a
 * rule to the row's end.
 */
export default function DashboardFooterHeading({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-[20px]">
      <h2 className="shrink-0 text-[20px] leading-[1.25] italic font-normal text-[#565E7B] mb-0">
        {children}
      </h2>
      <div className="flex-1 h-[1px] bg-[#E0E2E5]" />
    </div>
  );
}

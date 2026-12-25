import ContextButton from "@/src/shared/ui/ContextButton";
import useSidebarStore from "@/app/store/sidebarStore";

/**
 * The composer's Datasets button, sized for the legend header. Both toggle
 * and reflect the same `sidebarStore.dataCatalogOpen`, so they light up
 * together.
 */
export function LegendDatasetsButton() {
  const dataCatalogOpen = useSidebarStore((s) => s.dataCatalogOpen);
  const toggleDataCatalog = useSidebarStore((s) => s.toggleDataCatalog);

  return (
    <ContextButton
      contextType="layer"
      onClick={toggleDataCatalog}
      active={dataCatalogOpen}
      className="h-5 sm:h-5 bg-white px-1.5 text-[11px] sm:text-[11px]"
    />
  );
}

import { pixel, Table } from "@astryxdesign/core/Table";
import { SAMPLE_ZONES, type FloodZone } from "../model/workspace-data";

const columns = [
  { key: "id" as const, header: "Id", width: pixel(88) },
  { key: "name" as const, header: "Name", width: pixel(180) },
  { key: "ward" as const, header: "Ward", width: pixel(100) },
  {
    key: "areaHa" as const,
    header: "Area (ha)",
    align: "end" as const,
    width: pixel(96),
  },
  {
    key: "depthM" as const,
    header: "Depth (m)",
    align: "end" as const,
    width: pixel(96),
  },
];

export function AttributeTable() {
  return (
    <Table<FloodZone>
      data={SAMPLE_ZONES}
      columns={columns}
      density="compact"
      dividers="rows"
      hasHover
    />
  );
}

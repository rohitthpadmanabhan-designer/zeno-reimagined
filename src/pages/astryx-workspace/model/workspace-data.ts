export interface FloodZone extends Record<string, unknown> {
  id: string;
  name: string;
  ward: string;
  areaHa: number;
  depthM: number;
}

export interface ChatTurn {
  id: string;
  sender: "user" | "assistant";
  text: string;
}

export const WORKSPACE_TITLE = "Velachery flood zones";

export const SAMPLE_ZONES: FloodZone[] = [
  {
    id: "11181",
    name: "Velachery lake edge",
    ward: "Ward 178",
    areaHa: 18.4,
    depthM: 0.6,
  },
  {
    id: "11182",
    name: "Taramani link road",
    ward: "Ward 176",
    areaHa: 9.1,
    depthM: 0.4,
  },
  {
    id: "11183",
    name: "Baby Nagar",
    ward: "Ward 177",
    areaHa: 6.8,
    depthM: 0.8,
  },
  {
    id: "11184",
    name: "Vijayanagaram",
    ward: "Ward 179",
    areaHa: 12.2,
    depthM: 0.5,
  },
  {
    id: "11185",
    name: "Checkpost junction",
    ward: "Ward 175",
    areaHa: 4.3,
    depthM: 0.3,
  },
  {
    id: "11186",
    name: "Pallikaranai fringe",
    ward: "Ward 180",
    areaHa: 21.7,
    depthM: 0.9,
  },
];

export const HISTOGRAM_BINS = [
  { label: "0–5", count: 1 },
  { label: "5–10", count: 2 },
  { label: "10–15", count: 1 },
  { label: "15–20", count: 1 },
  { label: "20+", count: 1 },
];

export const INITIAL_CHAT: ChatTurn[] = [
  {
    id: "welcome",
    sender: "assistant",
    text: "This spike shows the map workspace on Astryx. Ask about the sample flood zones, or export the table.",
  },
];

/** Sample polygon over Velachery. Not a surveyed flood boundary. */
export const SAMPLE_ZONE_GEOJSON = {
  type: "FeatureCollection" as const,
  features: [
    {
      type: "Feature" as const,
      properties: { name: "Sample inundation" },
      geometry: {
        type: "Polygon" as const,
        coordinates: [
          [
            [80.209, 12.991],
            [80.228, 12.991],
            [80.231, 12.975],
            [80.214, 12.968],
            [80.205, 12.978],
            [80.209, 12.991],
          ],
        ],
      },
    },
  ],
};

export function zonesToCsv(zones: FloodZone[]): string {
  const header = "id,name,ward,area_ha,depth_m";
  const rows = zones.map(
    (zone) =>
      `${zone.id},"${zone.name}",${zone.ward},${zone.areaHa},${zone.depthM}`
  );
  return [header, ...rows].join("\n");
}

export function replyForPrompt(prompt: string, zoneCount: number): string {
  const trimmed = prompt.trim();
  if (!trimmed) return "Ask about the zones in view.";
  return `Sample reply for “${trimmed}”. ${zoneCount} flood-zone rows are in the table. This spike does not call the Zeno agent.`;
}

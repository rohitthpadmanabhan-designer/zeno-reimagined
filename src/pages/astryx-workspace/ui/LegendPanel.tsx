import { Badge } from "@astryxdesign/core/Badge";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { HISTOGRAM_BINS, SAMPLE_ZONES } from "../model/workspace-data";

export function LegendPanel() {
  const max = Math.max(...HISTOGRAM_BINS.map((bin) => bin.count));
  const totalHa = SAMPLE_ZONES.reduce((sum, zone) => sum + zone.areaHa, 0);

  return (
    <VStack gap={3} className="astryx-workspace-legend" hAlign="stretch">
      <Heading level={2}>Legend</Heading>
      <div className="astryx-workspace-layer">
        <span className="astryx-workspace-swatch" aria-hidden="true" />
        <div>
          <Text display="block" weight="semibold">
            Sample inundation zones
          </Text>
          <Text display="block" color="secondary" type="supporting">
            Spike geometry, not a surveyed boundary
          </Text>
        </div>
      </div>
      <div className="astryx-workspace-stat">
        <Text display="block" color="secondary" type="supporting">
          Zones in view
        </Text>
        <Text display="block" weight="semibold" hasTabularNumbers>
          {SAMPLE_ZONES.length}
        </Text>
      </div>
      <div className="astryx-workspace-stat">
        <Text display="block" color="secondary" type="supporting">
          Combined area
        </Text>
        <Text display="block" weight="semibold" hasTabularNumbers>
          {totalHa.toFixed(1)} ha
        </Text>
      </div>
      <div>
        <Text color="secondary" type="supporting">
          Zone size distribution
        </Text>
        <div
          className="astryx-workspace-histogram"
          role="img"
          aria-label="Zone size distribution"
        >
          {HISTOGRAM_BINS.map((bin) => (
            <div key={bin.label} className="astryx-workspace-bar-wrap">
              <div
                className="astryx-workspace-bar"
                style={{ height: `${Math.round((bin.count / max) * 64)}px` }}
              />
              <Text type="supporting" color="secondary">
                {bin.label}
              </Text>
            </div>
          ))}
        </div>
      </div>
      <Badge label="Astryx spike" variant="neutral" />
    </VStack>
  );
}

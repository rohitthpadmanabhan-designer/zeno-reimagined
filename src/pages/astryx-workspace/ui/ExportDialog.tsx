import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { HStack } from "@astryxdesign/core/HStack";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { VStack } from "@astryxdesign/core/VStack";
import { SAMPLE_ZONES, zonesToCsv } from "../model/workspace-data";

interface ExportDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ExportDialog({ isOpen, onOpenChange }: ExportDialogProps) {
  const [format, setFormat] = useState("CSV");
  const [applyFilters, setApplyFilters] = useState(false);

  const exportLayer = () => {
    const csv = zonesToCsv(SAMPLE_ZONES);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "velachery-flood-zones.csv";
    link.click();
    URL.revokeObjectURL(url);
    onOpenChange(false);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      purpose="form"
      width={420}
    >
      <DialogHeader
        title="Export layer"
        subtitle="Sample inundation zones"
        onOpenChange={onOpenChange}
      />
      <VStack gap={3} hAlign="stretch">
        <Selector
          label="Format"
          value={format}
          onChange={(value) => setFormat(value ?? "CSV")}
          options={["CSV"]}
          hasClear={false}
        />
        <Switch
          label="Apply filters"
          value={applyFilters}
          onChange={setApplyFilters}
          description="The spike table has no active filters."
        />
        <HStack gap={2} hAlign="end">
          <Button
            label="Cancel"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          />
          <Button
            label="Export layer"
            variant="primary"
            onClick={exportLayer}
            isDisabled={format !== "CSV"}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}

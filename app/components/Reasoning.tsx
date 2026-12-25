import {
  CaretDownIcon,
  CaretRightIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { ToolStepData } from "@/src/entities/chat";
import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import { cn } from "@/src/shared/lib/cn";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/src/shared/ui/coss/collapsible";
import { Separator } from "@/src/shared/ui/coss/separator";
import { formatToolName } from "@/app/lib/tool-display";
import useMapStore from "@/app/store/mapStore";
import { isAreaLayer } from "@/app/store/layerManagerSlice";

// Strip leading whitespace from each line so indented template literals
// in the API response don't get treated as Markdown code blocks (4+ spaces)
function trimLines(content: string): string {
  return content
    .split("\n")
    .map((l) => l.trimStart())
    .join("\n");
}

interface ReasoningProps {
  toolSteps: ToolStepData[];
  isLoading: boolean;
  reasoningDuration?: number;
}

function Reasoning({
  toolSteps,
  isLoading,
  reasoningDuration,
}: ReasoningProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentTool =
    toolSteps.length > 0 ? toolSteps[toolSteps.length - 1] : null;

  const areaName = useMapStore((state) => {
    const area = state.layers.find(isAreaLayer);
    return (
      area?.aoiSelection?.name ?? area?.selectionName ?? area?.name ?? null
    );
  });

  // While loading, show shimmer with dynamic status
  if (isLoading) {
    return (
      <div className="mb-4 flex items-center justify-start gap-2 p-2 px-3">
        {isLoading && (
          <div className="animate-spin">
            <SpinnerGapIcon size={16} className="text-muted-foreground" />
          </div>
        )}
        <span
          className="animate-[shimmer_1.5s_infinite] bg-[length:200%_100%] bg-clip-text text-xs text-muted-foreground"
          style={{
            backgroundImage:
              "linear-gradient(120deg, rgba(131, 131, 131, 0.5) 0%, rgba(0, 0, 0, 0.5) 50%, rgba(131, 131, 131, 0.5) 100%)",
          }}
        >
          {areaName
            ? `Generating insight for ${areaName}`
            : currentTool
              ? formatToolName(currentTool.name)
              : "Processing request..."}
        </span>
      </div>
    );
  }

  // After completion, show collapsible reasoning with tool cards
  if (!isLoading && toolSteps.length > 0) {
    return (
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="mb-4 p-2 px-3"
      >
        <CollapsibleTrigger className="w-full">
          <div
            className={cn(
              "flex cursor-pointer items-center justify-start gap-2 hover:opacity-80",
              isOpen && "mb-4 border-b border-border pb-2"
            )}
          >
            <span className="text-xs text-muted-foreground">
              Reasoned for {reasoningDuration?.toFixed(1) || "0.0"}s
            </span>
            {isOpen ? (
              <CaretDownIcon size={16} className="text-muted-foreground" />
            ) : (
              <CaretRightIcon size={16} className="text-muted-foreground" />
            )}
          </div>
        </CollapsibleTrigger>
        <CollapsiblePanel>
          <ol className="mb-4 ml-1 space-y-3 border-l border-border">
            {toolSteps.map((tool, index) => (
              <li
                key={`${tool.name}-${index}`}
                className="relative pl-4 text-xs"
              >
                <span
                  aria-hidden
                  className="absolute top-1 -left-[4.5px] size-2 rounded-full bg-muted-foreground"
                />
                <div className="mb-1 flex items-center gap-1.5 font-medium">
                  <span>{formatToolName(tool.name)}</span>
                  {tool.status === "error" && (
                    <span className="text-xs font-normal text-muted-foreground">
                      (did not complete)
                    </span>
                  )}
                </div>
                <div className="max-w-full text-xs">
                  <Markdown
                    remarkPlugins={[remarkBreaks]}
                    components={{
                      h1: ({ ...props }) => (
                        <>
                          <Separator className="my-2 bg-neutral-300" />
                          <h1
                            className="mb-2 text-sm font-semibold"
                            {...props}
                          />
                        </>
                      ),
                      h2: ({ ...props }) => (
                        <>
                          <Separator className="my-2 bg-neutral-300" />
                          <h2
                            className="mb-2 text-xs font-semibold"
                            {...props}
                          />
                        </>
                      ),
                      h3: ({ ...props }) => (
                        <>
                          <Separator className="my-2 bg-neutral-300" />
                          <h3
                            className="mb-2 text-xs font-semibold"
                            {...props}
                          />
                        </>
                      ),
                      // eslint-disable-next-line @typescript-eslint/no-unused-vars
                      p: ({ node: _, ...props }) => (
                        <div className="mb-2" {...props} />
                      ),
                      br: () => <div className="h-2" />,
                    }}
                  >
                    {tool.content ? trimLines(tool.content) : ""}
                  </Markdown>
                </div>
              </li>
            ))}
          </ol>
        </CollapsiblePanel>
      </Collapsible>
    );
  }

  return null;
}

export default Reasoning;

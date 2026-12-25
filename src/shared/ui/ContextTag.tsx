import { XIcon } from "@phosphor-icons/react";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import {
  ChatContextOptions,
  ChatContextType,
} from "@/src/shared/ui/ContextButton";
import { cn } from "@/src/shared/lib/cn";

interface ContextTagProps {
  contextType?: ChatContextType;
  content?: string;
  closeable?: boolean;
  onClose?: () => void;
}

function ContextTag({
  contextType = "area",
  content = "Beirut, Lebanon",
  closeable = false,
  onClose,
}: ContextTagProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 bg-background font-normal text-muted-foreground",
        closeable ? "border-border" : "border-transparent"
      )}
    >
      <span className="inline-flex shrink-0 items-center">
        {ChatContextOptions[contextType].icon}
      </span>
      <span className="truncate">{content}</span>
      {closeable && (
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onClose}
          aria-label={`Remove ${content}`}
          className="h-4 w-4 rounded-sm p-0 hover:bg-muted"
        >
          <XIcon size={10} />
        </Button>
      )}
    </Badge>
  );
}
export default ContextTag;

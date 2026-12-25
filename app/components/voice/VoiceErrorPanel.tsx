import {
  ArrowClockwiseIcon,
  MicrophoneIcon,
  MicrophoneSlashIcon,
  PlugsIcon,
  WaveformIcon,
} from "@phosphor-icons/react";
import type { VoiceErrorType } from "@/app/hooks/useSpeechInput";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";

interface ErrorSpec {
  title: string;
  body: string;
  Icon: typeof MicrophoneSlashIcon;
  RetryIcon: typeof ArrowClockwiseIcon;
  tintClassName: string;
}

const ERROR_SPECS: Record<VoiceErrorType, ErrorSpec> = {
  denied: {
    title: "Microphone access blocked",
    body: "Zeno can't hear you. Allow microphone access in your browser's site settings to use voice input.",
    Icon: MicrophoneSlashIcon,
    RetryIcon: ArrowClockwiseIcon,
    tintClassName: "bg-red-50 text-red-600",
  },
  "no-speech": {
    title: "No speech detected",
    body: "I didn't catch anything. Check that your microphone is working and try again.",
    Icon: WaveformIcon,
    RetryIcon: MicrophoneIcon,
    tintClassName: "bg-amber-50 text-amber-600",
  },
  "no-mic": {
    title: "No microphone found",
    body: "Connect a microphone to use voice input, or type your question instead.",
    Icon: PlugsIcon,
    RetryIcon: ArrowClockwiseIcon,
    tintClassName: "bg-red-50 text-red-600",
  },
  other: {
    title: "Voice input unavailable",
    body: "Something went wrong with voice input. Try again, or type your question instead.",
    Icon: MicrophoneSlashIcon,
    RetryIcon: ArrowClockwiseIcon,
    tintClassName: "bg-red-50 text-red-600",
  },
};

/**
 * Error state of the voice prompt box, wired to real SpeechRecognition error
 * types. Offers a retry and a "Type instead" escape back to the text box.
 */
export default function VoiceErrorPanel({
  errorType,
  onRetry,
  onDismiss,
  reducedMotion,
}: {
  errorType: VoiceErrorType;
  onRetry: () => void;
  onDismiss: () => void;
  reducedMotion: boolean;
}) {
  const spec = ERROR_SPECS[errorType];
  const { Icon, RetryIcon } = spec;

  return (
    <div
      className={cn(
        "flex gap-3",
        !reducedMotion && "animate-[fadeSlideIn_0.22s_ease_both]"
      )}
    >
      <span
        className={cn(
          "inline-flex size-[34px] flex-none items-center justify-center rounded-full",
          spec.tintClassName
        )}
      >
        <Icon size={18} />
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-foreground">{spec.title}</p>
        <p className="mt-1 text-xs leading-normal text-muted-foreground">
          {spec.body}
        </p>
        <div className="mt-3 flex gap-2">
          <Button type="button" onClick={onRetry} size="xs" className="gap-1.5">
            <RetryIcon size={14} />
            Try again
          </Button>
          <Button
            type="button"
            onClick={onDismiss}
            size="xs"
            variant="outline"
            className="border-[#E0E2E5] text-muted-foreground"
          >
            Type instead
          </Button>
        </div>
      </div>
    </div>
  );
}

import { StopIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";
import VoiceLanguageMenu from "./VoiceLanguageMenu";

function formatTimer(seconds: number): string {
  const mm = Math.floor(seconds / 60);
  const ss = seconds % 60;
  return `${mm}:${ss < 10 ? "0" : ""}${ss}`;
}

/**
 * The "listening" state of the voice prompt box: a red pulsing dot + timer,
 * the live transcript (finalised text plus greyed interim words), a language
 * override, and a "Stop & use" action that commits the transcript.
 */
export default function VoiceListeningPanel({
  seconds,
  committed,
  interim,
  lang,
  onLangChange,
  onStop,
  reducedMotion,
}: {
  seconds: number;
  committed: string;
  interim: string;
  lang: string;
  onLangChange: (code: string) => void;
  onStop: () => void;
  reducedMotion: boolean;
}) {
  const hasTranscript = committed.length > 0 || interim.length > 0;

  return (
    <div
      className={cn(
        "flex flex-col",
        !reducedMotion && "animate-[fadeSlideIn_0.22s_ease_both]"
      )}
    >
      {/* Visual: red dot + "Listening" + timer */}
      <div className="mb-2.5 flex min-h-[34px] items-center gap-2">
        <div className="flex flex-1 items-center gap-2">
          <div
            className={cn(
              "size-[9px] rounded-full bg-red-500",
              !reducedMotion && "animate-[vpDotBlink_1s_infinite]"
            )}
          />
          <span className="text-xs text-muted-foreground">Listening</span>
        </div>
        <span className="font-mono text-xs text-gray-500 tabular-nums">
          {formatTimer(seconds)}
        </span>
      </div>

      {/* Transcript */}
      <div className="min-h-[42px] text-sm leading-normal text-foreground">
        {hasTranscript ? (
          <>
            <span>{committed}</span>
            <span className="text-gray-400">
              {interim ? `${committed ? " " : ""}${interim}` : ""}
            </span>
          </>
        ) : (
          <span className="text-gray-400">Listening…</span>
        )}
      </div>

      {/* Footer: language override + stop */}
      <div className="mt-3 flex items-center justify-between">
        <VoiceLanguageMenu value={lang} onChange={onLangChange} />
        <Button
          type="button"
          onClick={onStop}
          aria-label="Stop and use transcript"
          className="h-auto gap-2 rounded-full bg-red-500 py-1.5 pr-3 pl-2 text-xs font-semibold text-white hover:bg-red-600"
        >
          <span className="inline-flex size-[22px] items-center justify-center rounded-full bg-white/30">
            <StopIcon size={11} weight="fill" />
          </span>
          Stop &amp; use
        </Button>
      </div>
    </div>
  );
}

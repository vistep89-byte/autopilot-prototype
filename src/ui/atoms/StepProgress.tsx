import { copy } from "@/content/copy";

/**
 * Segmented progress with three distinct states: done (crimson), current (ink, full) and upcoming (grey).
 * The broker's app half-fills the current segment; that reads as "half done", so this is a proposed change.
 * A done segment is a button: tap it to go straight back to that step.
 */
export function StepProgress({ total, current, onJump }: { total: number; current: number; onJump?: (step: number) => void }) {
  return (
    <div className="flex shrink-0 gap-1.5 px-4" role="group" aria-label={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const bar = (
          <span
            className={`block h-1 w-full rounded-full transition-colors duration-300 ${
              i < current ? "bg-primary" : i === current ? "bg-ink-strong" : "bg-surface-muted"
            }`}
          />
        );
        return i < current && onJump ? (
          // The tap area reaches 12 px above and below the 4 px bar without moving it.
          <button key={i} type="button" aria-label={copy.setup.jump(i + 1)} onClick={() => onJump(i)} className="-my-3 flex-1 py-3">
            {bar}
          </button>
        ) : (
          <span key={i} className="flex-1" aria-current={i === current ? "step" : undefined}>{bar}</span>
        );
      })}
    </div>
  );
}

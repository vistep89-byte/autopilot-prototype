"use client";
import { Text } from "@/ui/atoms/Text";

import { useState } from "react";
import { v2 } from "@/content/setupV2";
import { REACTIONS, reactionLabel, type Reaction, type TradeNote } from "@/domain/feedback";
import { nowIso, useApp } from "@/sim/store";
import { Button } from "@/ui/atoms/Button";
import { Chip } from "@/ui/atoms/Chip";
import { Hint } from "@/ui/molecules/Hint";
import { Panel } from "@/ui/atoms/Panel";
import { SectionHeader } from "@/ui/molecules/Section";
import { Tag } from "@/ui/atoms/Tag";
import { VoiceField } from "@/ui/molecules/VoiceField";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** What a spoken note sounds like in the prototype, per market. */
const SPOKEN: Record<string, string> = {
  GBPUSD: "Don't sell the pound right after UK data. It jumps around too much.",
  EURUSD: "Closed too early, it kept going for another 40 pips.",
  USDJPY: "This one was too big for me.",
};

/**
 * Notes on one trade: a quick reaction, or words typed or said. Autopilot answers with what it understood and,
 * when a rule would fix it, drafts one to add or leave. The note itself never changes how it trades.
 */
export function TradeNotes({ apId, tradeId, name }: { apId: string; tradeId: string; name: string }) {
  const t = v2.notes;
  const { state, dispatch } = useApp();
  const trade = state.autopilots.find((a) => a.id === apId)?.trades.find((x) => x.id === tradeId);
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [text, setText] = useState("");
  if (!trade) return null;
  const notes = trade.notes ?? [];
  const send = () => {
    dispatch({ type: "noteTrade", id: apId, tradeId, reaction: reaction ?? undefined, text, at: nowIso() });
    setReaction(null);
    setText("");
  };
  return (
    <section className="mt-6" aria-label={t.title(name)}>
      <SectionHeader as="h3">{t.title(name)}</SectionHeader>
      <Text variant="caption" tone="muted" leading="snug">{t.lead}</Text>

      {notes.length > 0 && (
        <ol className="mt-3 space-y-3">
          {notes.map((n) => (
            <Note key={n.id} n={n} name={name} onAnswer={(add) => dispatch({ type: "answerNote", id: apId, tradeId, noteId: n.id, add, at: nowIso() })} />
          ))}
        </ol>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {REACTIONS.map((r) => (
          <Chip key={r.id} label={r.label} selected={reaction === r.id} onToggle={() => setReaction(reaction === r.id ? null : r.id)} />
        ))}
      </div>
      <VoiceField
        label={t.placeholder}
        value={text}
        onChange={setText}
        placeholder={t.placeholder}
        listeningText={t.listening}
        spoken={SPOKEN[trade.instrument] ?? SPOKEN.EURUSD}
        sayLabel={v2.rules.say}
        stopLabel={v2.words.stop}
        rows={3}
        className="mt-3"
      />
      <Button size="md" variant="dark" disabled={!reaction && !text.trim()} onClick={send} className="mt-3">
        {t.send}
      </Button>
    </section>
  );
}

function Note({ n, name, onAnswer }: { n: TradeNote; name: string; onAnswer: (add: boolean) => void }) {
  const t = v2.notes;
  return (
    <li>
      <Panel tone="outline" className="space-y-2">
        <Text variant="caption" tone="muted">
          {t.you} · {day(n.at)}
        </Text>
        {(n.reaction || n.text) && (
          <Text variant="body" tone="strong" leading="snug">
            {n.reaction && <Tag className="mr-1.5 align-[1px]">{reactionLabel(n.reaction)}</Tag>}
            {n.text}
          </Text>
        )}
        <Text variant="caption" tone="muted" className="border-t border-hairline pt-2">{name}</Text>
        <Text variant="body" tone="strong" voice leading="snug">{n.reply}</Text>
        {n.suggestion && (
          <div className="rounded-tile bg-surface-sunken p-3">
            <Text variant="caption" tone="muted">{t.suggests}</Text>
            <Text variant="body-lg" tone="strong" leading="snug" className="mt-0.5">{n.suggestion.text}</Text>
            {!n.outcome && (
              <>
                <Hint className="mt-2">{t.stricter}</Hint>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button size="md" variant="secondary" onClick={() => onAnswer(false)}>
                    {t.keep}
                  </Button>
                  <Button size="md" variant="dark" onClick={() => onAnswer(true)}>
                    {t.add}
                  </Button>
                </div>
              </>
            )}
            {n.outcome === "added" && <Hint tone="success" className="mt-2">{t.added}</Hint>}
            {n.outcome === "note" && <Hint className="mt-2">{t.kept}</Hint>}
          </div>
        )}
      </Panel>
    </li>
  );
}

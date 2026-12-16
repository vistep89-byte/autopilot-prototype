import type { ElementType } from "react";
import { formatMoney } from "@/domain/money";
import { Text, type TextTone, type TextVariant, type TextWeight } from "./Text";

type FigureTone = "result" | "loss" | TextTone;

function toneOf(tone: FigureTone, value: number): TextTone {
  if (tone === "result") return value > 0 ? "gain" : value < 0 ? "loss" : "muted";
  if (tone === "loss") return value < 0 ? "loss" : "strong";
  return tone;
}

type FigureProps = {
  value: number;
  variant?: TextVariant;
  tone?: FigureTone;
  weight?: TextWeight;
  leading?: "normal" | "snug" | "tight";
  as?: ElementType;
  className?: string;
};

/**
 * Money and Percent — every figure the client reads as a result. Tabular, with a true minus sign.
 *
 * value   the amount (€) or the change in per cent
 * signed  + in front of a gain (a result); off for a balance or a limit
 * cents   €46.20 by default; off for round limits (€800)
 * tone    result: green when up, red when down, grey at zero (a change, a trade's P&L)
 *         loss:   red when down, otherwise strong ink (the big number: green there would shout)
 *         or any Text tone, for a figure that isn't a result
 */
export function Money({ value, signed = true, cents = true, variant, tone = "inherit", weight, leading, as = "span", className }: FigureProps & { signed?: boolean; cents?: boolean }) {
  return (
    <Text as={as} variant={variant} tone={toneOf(tone, value)} weight={weight} leading={leading} numeric className={className}>
      {formatMoney(value, { sign: signed, cents })}
    </Text>
  );
}

/** Percent — a return or a change in per cent, one decimal, coloured as a result by default. */
export function Percent({ value, digits = 1, variant, tone = "result", weight, as = "span", className }: FigureProps & { digits?: number }) {
  const body = `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(digits)}%`;
  return (
    <Text as={as} variant={variant} tone={toneOf(tone, value)} weight={weight} numeric className={className}>
      {body}
    </Text>
  );
}

const withCents = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const noCents = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const MINUS = "−";

/** €1,000.00 · +€42.45 · −€9.99 (true minus sign, never a hyphen). */
export function formatMoney(
  amount: number,
  opts: { sign?: boolean; cents?: boolean } = {},
): string {
  const fmt = opts.cents === false ? noCents : withCents;
  const body = fmt.format(Math.abs(amount));
  if (amount < 0) return MINUS + body;
  if (opts.sign && amount > 0) return "+" + body;
  return body;
}

export function formatPercent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

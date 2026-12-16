/**
 * What Autopilot may trade: the EU broker's retail range. Every product is a CFD on an MT5 account,
 * so the groups and tickers are the broker's own (the broker's site (/eu/instruments)), the ones the client also sees in MetaTrader 5.
 * Leverage is the ESMA retail maximum per class.
 */
export type InstrumentGroup = "fx" | "indices" | "commodities" | "stocks" | "crypto";

export type Instrument = {
  id: string;
  /** The broker / MT5 ticker. */
  symbol: string;
  /** Plain name, for clients who don't read tickers. */
  name: string;
  group: InstrumentGroup;
  /** ESMA retail leverage cap, e.g. 30 means 1:30. */
  leverage: number;
};

export const INSTRUMENTS: Instrument[] = [
  { id: "EURUSD", symbol: "EURUSD", name: "Euro / US dollar", group: "fx", leverage: 30 },
  { id: "GBPUSD", symbol: "GBPUSD", name: "Pound / US dollar", group: "fx", leverage: 30 },
  { id: "USDJPY", symbol: "USDJPY", name: "US dollar / Yen", group: "fx", leverage: 30 },
  { id: "EURGBP", symbol: "EURGBP", name: "Euro / Pound", group: "fx", leverage: 30 },
  { id: "AUDUSD", symbol: "AUDUSD", name: "Australian dollar / US dollar", group: "fx", leverage: 20 },
  { id: "US500", symbol: "US500", name: "S&P 500", group: "indices", leverage: 20 },
  { id: "USTEC", symbol: "USTEC", name: "Nasdaq 100", group: "indices", leverage: 20 },
  { id: "DE40", symbol: "DE40", name: "Germany 40", group: "indices", leverage: 20 },
  { id: "UK100", symbol: "UK100", name: "UK 100", group: "indices", leverage: 20 },
  { id: "XAUUSD", symbol: "XAUUSD", name: "Gold", group: "commodities", leverage: 20 },
  { id: "XAGUSD", symbol: "XAGUSD", name: "Silver", group: "commodities", leverage: 10 },
  { id: "BRENT", symbol: "BRENT", name: "Brent oil", group: "commodities", leverage: 10 },
  { id: "XTIUSD", symbol: "XTIUSD", name: "WTI oil", group: "commodities", leverage: 10 },
  { id: "AAPL", symbol: "AAPL", name: "Apple", group: "stocks", leverage: 5 },
  { id: "NVDA", symbol: "NVDA", name: "NVIDIA", group: "stocks", leverage: 5 },
  { id: "SPY", symbol: "SPY", name: "S&P 500 ETF", group: "stocks", leverage: 5 },
  { id: "BTCUSD", symbol: "BTCUSD", name: "Bitcoin", group: "crypto", leverage: 2 },
  { id: "ETHUSD", symbol: "ETHUSD", name: "Ethereum", group: "crypto", leverage: 2 },
  { id: "SOLUSD", symbol: "SOLUSD", name: "Solana", group: "crypto", leverage: 2 },
];

export const GROUPS: { id: InstrumentGroup; label: string; note?: string }[] = [
  { id: "fx", label: "Forex", note: "60+ pairs. Open 24 hours, Monday to Friday." },
  { id: "indices", label: "Stock indices" },
  { id: "commodities", label: "Commodities", note: "Metals and energy. Open 24 hours, Monday to Friday." },
  { id: "stocks", label: "Stocks & ETFs", note: "US hours only, 14:35–20:55 CET." },
  { id: "crypto", label: "Crypto", note: "Trades every day, weekends with less liquidity. Holding a buy overnight costs about 10% a year." },
];

/** A narrow start, offered as a one-tap shortcut on the empty Markets step. */
export const SUGGESTED = ["EURUSD", "GBPUSD", "USDJPY"];

export function symbolOf(id: string): string {
  return INSTRUMENTS.find((i) => i.id === id)?.symbol ?? id;
}

export function nameOf(id: string): string {
  return INSTRUMENTS.find((i) => i.id === id)?.name ?? id;
}

export function maxLeverage(ids: string[]): number {
  return Math.max(0, ...INSTRUMENTS.filter((i) => ids.includes(i.id)).map((i) => i.leverage));
}

/** The EU broker account types (the broker's site (/eu/trading/accounts-overview)). Autopilot runs on its own MT5 account. */
export const ACCOUNT_TYPES = {
  raw: { label: "Raw", cost: "Spread from 0.0 pips + $3 commission per lot, each side" },
  classic: { label: "Classic", cost: "Spread from 1.6 pips, no commission" },
} as const;
export type AccountType = keyof typeof ACCOUNT_TYPES;

/** The EU broker retail margin rules: margin call at 100%, positions closed from 50% (stop out). */
export const MARGIN = { call: 100, stopOut: 50, autopilotFloor: 150, autopilotOpenMin: 250 } as const;

export const isStock = (id: string) => INSTRUMENTS.find((i) => i.id === id)?.group === "stocks";

/**
 * Roughly what the smallest trade the broker allows (0.01 lot) risks with a sensible stop.
 * Gold: a stop $20 away on 0.01 lot ≈ €17. Below this limit per trade, it can't trade the market at all.
 */
export const SMALLEST_TRADE_RISK: Record<string, number> = { XAUUSD: 17 };

/**
 * Every notification the Autopilot sends, word for word. The Autopilot works while the app is closed,
 * and a request lives 60 seconds, so most real moments happen here, not in the app.
 */
import { BRAND } from "@/content/brand";
export type Delivery = "always" | "trades" | "everything";

export type Note = {
  id: string;
  title: string;
  body: string;
  /** Who gets it: "always" ignores the client's notification setting. */
  delivery: Delivery;
  /** Where a tap opens. */
  href: string;
  /** What can be done without opening the app. */
  actions?: { label: string; auth?: boolean }[];
  ago: string;
};

export const GROUPS: { title: string; lead: string; notes: Note[] }[] = [
  {
    title: "Needs you now",
    lead: "Always sent",
    notes: [
      {
        id: "request",
        title: "Atlas wants to buy USDJPY",
        body: "0.06 lot, €9.30 at risk, within your €10. Stop 154.950, target 155.760.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=one",
        actions: [{ label: "Decline" }, { label: "Approve", auth: true }],
        ago: "now",
      },
      {
        id: "expired",
        title: "Atlas let the USDJPY idea go",
        body: "No answer in 60 seconds, so nothing happened.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=away",
        ago: "2m ago",
      },
    ],
  },
  {
    title: "Something went wrong",
    lead: "Always sent",
    notes: [
      {
        id: "margin",
        title: "Atlas protected your margin",
        body: "Margin fell to 130%, so it closed GBPUSD. Back at 586%.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=margin",
        ago: "07:02",
      },
      {
        id: "paused",
        title: "Rex paused itself",
        body: "It lost €61.30, more than you allow. From now on it only suggests trades.",
        delivery: "always",
        href: "/autopilot/ap3?scenario=several",
        ago: "Yesterday",
      },
      {
        id: "rejected",
        title: "USDJPY order rejected",
        body: "The price moved 5 pips before it reached the market. Nothing bought, nothing lost.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=rejected",
        ago: "Yesterday",
      },
      {
        id: "loss",
        title: "Atlas: GBPUSD −€9.60",
        body: "It hit its stop, within your €10 limit.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=one&why=atlas-t14",
        ago: "Fri",
      },
      {
        id: "broker",
        title: `${BRAND} paused all Autopilots`,
        body: "Prices are moving too fast to trade safely. Open trades keep their stops.",
        delivery: "always",
        href: "/autopilot/control?scenario=halted",
        ago: "14:32",
      },
    ],
  },
  {
    title: "Trades",
    lead: "Trades only, Everything",
    notes: [
      {
        id: "bought",
        title: "Atlas bought EURUSD",
        body: "0.03 lot at 1.16620. Stop 1.16280 and target 1.17300 are in place. €8.93 at risk.",
        delivery: "trades",
        href: "/autopilot/ap1?scenario=one&why=atlas-open-t1",
        ago: "08:45",
      },
      {
        id: "won",
        title: "Atlas: EURUSD +€21.80",
        body: "It hit its target. €10.90 went to your wallet.",
        delivery: "trades",
        href: "/autopilot/ap1?scenario=one&why=atlas-t13",
        ago: "Thu",
      },
    ],
  },
  {
    title: "Everything else",
    lead: "Everything",
    notes: [
      {
        id: "quiet",
        title: "Atlas: no trade for 5 days",
        body: "Nothing fit your limits, so it waited.",
        delivery: "everything",
        href: "/autopilot/ap1?scenario=stuck",
        ago: "09:41",
      },
      {
        id: "practice",
        title: "Nova finished its practice week",
        body: "It kept every limit. Time to decide.",
        delivery: "everything",
        href: "/autopilot/ap2?scenario=several",
        ago: "Sun",
      },
      {
        id: "update",
        title: "Atlas got an update",
        body: "Version 2.4 is stricter about news and spreads. Your rules are the same.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=update",
        ago: "07:00",
      },
      {
        id: "change",
        title: "Atlas now risks €20 a trade",
        body: "Yesterday's change has started.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=one&sheet=rules",
        ago: "09:00",
      },
      {
        id: "week",
        title: "Atlas's week: +€25.80",
        body: "5 trades, 3 won, all within plan.",
        delivery: "always",
        href: "/autopilot/ap1?scenario=one&sheet=week",
        ago: "Sun 18:00",
      },
    ],
  },
];

export const DELIVERY_LABEL: Record<Delivery, string> = { always: "Always sent", trades: "Trades only", everything: "Everything" };

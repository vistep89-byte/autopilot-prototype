import { createHmac, timingSafeEqual } from "node:crypto";

/** The cookie that says this browser has the password. It holds a signature, never the password itself. */
export const PASS_COOKIE = "autopilot-pass";

/**
 * HMAC of a value, keyed only on the server's own settings (PROTOTYPE_SECRET, else the server's password),
 * never on what was typed, so the cookie can't be worked out from the public code and a guess.
 */
export function sign(value: string) {
  const key = process.env.PROTOTYPE_SECRET || `autopilot:${process.env.PROTOTYPE_PASSWORD ?? ""}`;
  return createHmac("sha256", key).update(value).digest();
}

/** The cookie value for the server's password. */
export const passToken = (password: string) => sign(password).toString("hex");

/** Constant-time: does this cookie, or this typed password, match? */
export function matches(given: Buffer, expected: Buffer) {
  return given.length === expected.length && timingSafeEqual(given, expected);
}

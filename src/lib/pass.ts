/** The cookie that says this browser has the password. It holds a signature, never the password itself. */
export const PASS_COOKIE = "autopilot-pass";

/**
 * HMAC of the password, keyed on PROTOTYPE_SECRET when the deployment sets one, so the cookie can't be
 * worked out from the public code and a guessed password alone.
 */
export async function passToken(password: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(process.env.PROTOTYPE_SECRET || `autopilot:${password}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(password));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

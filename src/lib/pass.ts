/** The cookie that says this browser has the password. It holds a hash, never the password itself. */
export const PASS_COOKIE = "autopilot-pass";

export async function passToken(password: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`autopilot:${password}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

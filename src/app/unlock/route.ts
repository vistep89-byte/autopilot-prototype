import { NextResponse, type NextRequest } from "next/server";
import { PASS_COOKIE, matches, passToken, sign } from "@/lib/pass";

/**
 * The password page in front of the prototype (see proxy.ts). Plain HTML, outside the app:
 * it is not a screen of the product, only the door to it.
 */
function page(next: string, wrong: boolean) {
  const safe = next.replace(/[^\w\-./?=&%]/g, "");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>Autopilot · prototype</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:flex;align-items:center;justify-content:center;background:#f6f6f6;color:#2b2b2b;font:17px/24px -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;-webkit-font-smoothing:antialiased;padding:24px}
form{width:100%;max-width:360px;background:#fff;border-radius:20px;padding:28px 24px;box-shadow:0 0 0 1px #e4e4e4}
h1{margin:0;font-size:24px;line-height:30px;font-weight:600}p{margin:8px 0 20px;font-size:15px;line-height:22px;color:#5f5f5f}
input{width:100%;height:52px;border-radius:14px;border:1px solid #d6d6d6;padding:0 16px;font:inherit;outline:none}input:focus{border-color:#2b2b2b}
button{margin-top:12px;width:100%;height:56px;border:0;border-radius:16px;background:#d9003b;color:#fff;font:inherit;font-weight:600}
.err{color:#c4002f;margin:10px 0 0;font-size:15px}
</style></head><body>
<form method="post" action="/unlock">
<h1>Autopilot</h1>
<p>A design prototype, shared by link. Enter the password from the message you got with it.</p>
<input type="hidden" name="next" value="${safe}">
<input type="password" name="password" autocomplete="current-password" placeholder="Password" autofocus aria-label="Password">
${wrong ? '<p class="err" role="alert">That password doesn’t match. Check the message and try again.</p>' : ""}
<button type="submit">Open</button>
</form></body></html>`;
}

const html = (body: string, status = 200) =>
  new NextResponse(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

/** Only a path on this site, never another address ("//x" and "/\\x" are other sites to a browser). */
const local = (next: string | null) => (next && /^\/(?![\\/])/.test(next) ? next : "/");

export function GET(request: NextRequest) {
  return html(page(local(request.nextUrl.searchParams.get("next")), false));
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const next = local(String(form.get("next") ?? "/"));
  const password = process.env.PROTOTYPE_PASSWORD;
  if (!password) return NextResponse.redirect(new URL(next, request.url), 303);
  // Compare signatures, not the words, so the time it takes says nothing about the password.
  if (!matches(sign(String(form.get("password") ?? "").trim()), sign(password))) return html(page(next, true), 401);
  const token = passToken(password);
  const target = new URL(next, request.url);
  const res = NextResponse.redirect(target.origin === request.nextUrl.origin ? target : new URL("/", request.url), 303);
  res.cookies.set(PASS_COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return res;
}

import { NextResponse, type NextRequest } from "next/server";
import { PASS_COOKIE, matches, passToken } from "@/lib/pass";

/**
 * A light password in front of the prototype and Storybook, so they open only for the people
 * the link was sent to. On only where PROTOTYPE_PASSWORD is set (the deployment): local
 * development, screenshots and tests run without it.
 */
const OPEN = ["/unlock", "/robots.txt", "/manifest.webmanifest", "/icon.svg", "/apple-icon.png", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];

export function proxy(request: NextRequest) {
  const password = process.env.PROTOTYPE_PASSWORD;
  if (!password) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  if (OPEN.includes(pathname)) return NextResponse.next();
  const cookie = request.cookies.get(PASS_COOKIE)?.value ?? "";
  if (matches(Buffer.from(cookie, "utf8"), Buffer.from(passToken(password), "utf8"))) return NextResponse.next();
  const url = new URL("/unlock", request.url);
  url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

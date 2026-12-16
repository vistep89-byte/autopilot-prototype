import type { MetadataRoute } from "next";

/** Shared by link only: no crawler is welcome anywhere, Storybook included. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}

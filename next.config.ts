import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge sits on top of the tab bar; reviewers never see it, and neither should screenshots.
  devIndicators: false,
  // Storybook is built into public/storybook on deploy (see vercel.json), so the design system opens
  // from the same address as the prototype: /storybook.
  // The prototype and Storybook are shared by link, never listed: every response, files in public/ included,
  // tells search engines not to index, follow or archive it.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] }];
  },
  async redirects() {
    return [{ source: "/storybook", destination: "/storybook/index.html", permanent: false }];
  },
  // Lets one phone on the same Wi-Fi open the dev server for hands-on testing.
  // Set DEV_LAN_HOST=<this Mac's IP> in .env.local (not committed); unset, only localhost is allowed.
  allowedDevOrigins: process.env.DEV_LAN_HOST ? [process.env.DEV_LAN_HOST] : [],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

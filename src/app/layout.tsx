import type { Metadata, Viewport } from "next";
import { AppProvider } from "@/sim/store";
import { DeviceFrame } from "@/ui/templates/DeviceFrame";
import "./globals.css";

export const metadata: Metadata = {
  title: "Autopilot · design prototype",
  description: "Design prototype of an AI trading assistant. Simulated, no real money.",
  // Shared by link with the people reviewing it, never listed: no search engine indexes or archives it.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  appleWebApp: { title: "Autopilot", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <body>
        <AppProvider>
          <DeviceFrame>{children}</DeviceFrame>
        </AppProvider>
      </body>
    </html>
  );
}

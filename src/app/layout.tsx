import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AnalyticsConsent } from "@/components/analytics-consent";
import "./globals.css";
import "./brand.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: "Inflascope — Try. Review. Share.", template: "%s | Inflascope" },
  description: "Brands gift products to approved Inflascope Insiders for genuine testing, social sharing and honest reviews.",
  applicationName: "inflascope",
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#175640" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}<AnalyticsConsent /></body></html>;
}

import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { clinic } from "@/lib/data/clinic";
import { SITE_URL } from "@/lib/utils";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${clinic.name} — ${clinic.specialty} in Austin, TX`,
    template: `%s · ${clinic.name}`,
  },
  description:
    "Family and internal medicine in North Austin. Same-day visits, forty-minute first appointments, on-site lab and X-ray, and a nurse line answered 24/7.",
  applicationName: clinic.name,
  authors: [{ name: clinic.name }],
  keywords: [
    "family medicine Austin",
    "primary care Austin",
    "internal medicine North Austin",
    "same-day doctor Austin",
    "telehealth Austin",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: clinic.name,
    title: `${clinic.name} — ${clinic.tagline}`,
    description:
      "Primary care for the whole household in North Austin. Same-day slots, on-site labs, and clinicians who remember the details.",
    url: SITE_URL,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${clinic.name} — ${clinic.tagline}`,
    description: "Family and internal medicine in North Austin. Book online in about a minute.",
  },
  robots: { index: true, follow: true },
  other: {
    "geo.region": "US-TX",
    "geo.placename": "Austin",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A241D",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

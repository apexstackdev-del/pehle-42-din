import type { Metadata, Viewport } from "next";
import { Geist_Mono, Kalam, Mukta, Noto_Nastaliq_Urdu, Noto_Sans_Bengali, Yatra_One } from "next/font/google";
import "./globals.css";

const body = Mukta({ variable: "--font-mukta", subsets: ["latin", "devanagari"], weight: ["400", "500", "600", "700"] });
const display = Yatra_One({ variable: "--font-yatra", subsets: ["latin", "devanagari"], weight: "400" });
const hand = Kalam({ variable: "--font-kalam", subsets: ["latin", "devanagari"], weight: ["400", "700"] });
const bengali = Noto_Sans_Bengali({ variable: "--font-bengali", subsets: ["bengali"], weight: ["400", "600"] });
const urdu = Noto_Nastaliq_Urdu({ variable: "--font-urdu", subsets: ["arabic"], weight: ["400", "600"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pehle 42 Din · Every newborn visit, recorded by speaking",
  description:
    "A voice-first prototype for ASHA workers. Speak the newborn home visit in Hindi or Hinglish; the HBNC card fills itself, danger signs trigger referral, and the Rs 250 incentive is not lost to paperwork.",
  applicationName: "Pehle 42 Din",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Pehle 42 Din",
    description: "Har ghar bhent, bas bolkar. Every newborn home visit, recorded by speaking.",
    images: ["/img/hero-scene.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F6EAD3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${hand.variable} ${bengali.variable} ${urdu.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

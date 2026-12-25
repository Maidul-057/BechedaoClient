import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import "./globals.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });
// Covers both Bangla and Latin, so the two scripts in the brand share one voice.
const anek = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--font-anek" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: "Bechedaw.com | Buy and sell pre-owned goods", template: "%s | Bechedaw.com" },
  description:
    "A community marketplace for pre-owned goods in Bangladesh. Verified sellers, reviewed listings and secure payment.",
};

export const viewport: Viewport = { themeColor: "#0b6b4b" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="bechedaw" data-scroll-behavior="smooth" className={`${hanken.variable} ${anek.variable}`}>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Hanken_Grotesk, Rethink_Sans } from "next/font/google";
import "./globals.css";

// Downloaded at build time and served from the shop itself.
const body = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-hanken" });
const display = Rethink_Sans({ subsets: ["latin"], weight: ["700"], variable: "--font-rethink" });

export const metadata: Metadata = {
  title: "DiviSiri Shop",
  // Kept out of search engines until launch.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Hanken_Grotesk, Rethink_Sans } from "next/font/google";
import { GTM_ID } from "@/lib/analytics";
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
      <head>
        {/* Google Tag Manager */}
        {/* eslint-disable-next-line @next/next/next-script-for-ga -- the container snippet is used as supplied */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
          }}
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, Playfair_Display, Readex_Pro } from "next/font/google";
import { SITE_URL, T } from "@/lib/copy";
import type { Locale } from "@/lib/venues";

const readex = Readex_Pro({ subsets: ["arabic", "latin"], variable: "--font-readex", display: "swap" });
const ruqaa = Aref_Ruqaa({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--font-ruqaa", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["italic"], variable: "--font-playfair", display: "swap" });

export const metadataFor = (l: Locale): Metadata => ({
  metadataBase: new URL(SITE_URL),
  // Let Google show large pictures and full-length snippets in its results.
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  verification: { google: "fho5tzrxIFQPwJbDwx3ayFGGukvCyl3lPgxpUO_NU3k" },
  title: T.title[l],
  description: T.description[l],
  applicationName: T.brand[l],
  manifest: l === "ar" ? "/manifest.webmanifest" : "/manifest.en.webmanifest",
  alternates: { canonical: l === "ar" ? "/" : "/en/", languages: { ar: "/", en: "/en/", "x-default": "/en/" } },
  appleWebApp: { capable: true, title: T.brand[l], statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", siteName: T.brand[l], title: T.title[l], description: T.description[l], url: l === "ar" ? "/" : "/en/", locale: l === "ar" ? "ar_AE" : "en_US", alternateLocale: l === "ar" ? "en_US" : "ar_AE" },
  twitter: { card: "summary_large_image" },
});
export const viewport: Viewport = { themeColor: "#070B14", width: "device-width", initialScale: 1, viewportFit: "cover" };

export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${readex.variable} ${ruqaa.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body>
        {/* People who already walked in this session go straight to the map. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.yalsaIn||/[?&](place|city)=/.test(location.search))document.documentElement.dataset.in="1"}catch(e){}` }} />
        {children}
      </body>
    </html>
  );
}

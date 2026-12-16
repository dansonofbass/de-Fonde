import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./enhancements.css";
import "./partner-layout.css";
import { Header, Footer } from "@/components/site";
import { siteUrl } from "@/lib/config";
import { ScrollReveals } from "@/components/scroll-reveals";
import { HeaderMetrics } from "@/components/header-metrics";
const montserrat = localFont({
  src: "../public/fonts/montserrat-latin-variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-montserrat",
});
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "de Føndes — Beyond Trading.", template: "%s | de Føndes" },
  description:
    "Market perspectives, useful resources and a supportive trading community. Experience more with de Føndes.",
  openGraph: {
    type: "website",
    siteName: "de Føndes",
    images: ["/opengraph-image.png"],
  },
  robots:
    process.env.LAUNCH_APPROVED === "true"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {!process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <div className="preview-note">
            LOCAL PREVIEW · Live services disabled
          </div>
        )}
        <div className="site-shell">
          <HeaderMetrics>
            <Header />
          </HeaderMetrics>
          <main id="main">{children}</main>
          <Footer />
          <ScrollReveals />
        </div>
      </body>
    </html>
  );
}

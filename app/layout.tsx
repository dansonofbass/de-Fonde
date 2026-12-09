import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header, Footer } from "@/components/site";
import { siteUrl } from "@/lib/config";
const manrope = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/manrope/files/manrope-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/manrope/files/manrope-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/manrope/files/manrope-latin-800-normal.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-manrope",
});
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "de Fønde — Beyond Trading.", template: "%s | de Fønde" },
  description:
    "Market perspectives, useful resources and a supportive trading community. Experience more with de Fønde.",
  openGraph: {
    type: "website",
    siteName: "de Fønde",
    images: ["/opengraph-image"],
  },
  robots:
    process.env.LAUNCH_APPROVED === "true"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {!process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <div className="preview-note">
            LOCAL PREVIEW · Provisional brand artwork · Live services disabled
          </div>
        )}
        <div className="site-shell">
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}

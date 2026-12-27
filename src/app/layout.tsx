import type { Metadata, Viewport } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { site } from "@/lib/data";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FFF8EE",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description:
    "مطبخ ست البيت — وصفات أكل بيتي مصري على أصوله بمقادير مظبوطة وخطوات سهلة وفيديوهات قصيرة. محشي، ملوخية، كشري، حواوشي، بسبوسة وكنافة.",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: site.name,
    title: `${site.name} | ${site.tagline}`,
    description:
      "وصفات أكل بيتي مصري يفتح النفس بمقادير مجربة وخطوات سهلة وواضحة.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${tajawal.variable}`}>
      <body className="min-h-screen flex flex-col bg-cream text-espresso selection:bg-saffron/35 selection:text-espresso">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:bg-clay focus:text-white focus:px-4 focus:py-2 focus:rounded-xl focus:font-bold"
        >
          انتقلي للمحتوى الرئيسي
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
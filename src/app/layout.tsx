import type { Metadata, Viewport } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getLiveCategories, getLiveSite } from "@/lib/store";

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

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSite();
  return {
    metadataBase: new URL(site.siteUrl || "https://matbakh-set-elbait.vercel.app"),
    title: {
      default: `${site.name} | ${site.tagline}`,
      template: `%s | ${site.name}`,
    },
    description:
      "مطبخ ست البيت — وصفات أكل بيتي مصري على أصوله بمقادير مظبوطة وخطوات سهلة وفيديوهات قصيرة. محشي، ملوخية، كشري، حواوشي، بسبوسة وكنافة.",
    openGraph: {
      type: "website",
      locale: "ar_EG",
      url: site.siteUrl || "https://matbakh-set-elbait.vercel.app",
      siteName: site.name,
      title: `${site.name} | ${site.tagline}`,
      description:
        "وصفات أكل بيتي مصري يفتح النفس بمقادير مجربة وخطوات سهلة وواضحة.",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: "طبق كشري مصري من مطبخ ست البيت",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${site.name} | ${site.tagline}`,
      description:
        "وصفات أكل بيتي مصري يفتح النفس بمقادير مجربة وخطوات سهلة وواضحة.",
      images: ["/opengraph-image"],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [site, categories] = await Promise.all([
    getLiveSite(),
    getLiveCategories(),
  ]);

  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${tajawal.variable}`}>
      <body className="min-h-screen flex flex-col bg-cream text-espresso selection:bg-saffron/35 selection:text-espresso">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:bg-clay focus:text-white focus:px-4 focus:py-2 focus:rounded-xl focus:font-bold"
        >
          انتقلي للمحتوى الرئيسي
        </a>
        <Header siteName={site.name} siteTagline={site.tagline} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer site={site} categories={categories} />
      </body>
    </html>
  );
}
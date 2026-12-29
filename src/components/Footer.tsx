import Link from "next/link";
import { Instagram, Lock } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { WhatsAppLink } from "./WhatsAppLink";
import {
  categories as defaultCategories,
  site as defaultSite,
  type Category,
  type SiteConfig,
} from "@/lib/data";

interface FooterProps {
  site?: SiteConfig;
  categories?: Category[];
}

export function Footer({
  site = defaultSite,
  categories = defaultCategories,
}: FooterProps) {
  return (
    <footer className="mt-16 bg-cream-soft border-t border-beige text-espresso">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-beige">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandMark className="w-11 h-11 shrink-0" />
              <div>
                <p className="font-display font-extrabold text-xl text-espresso leading-tight">
                  {site.name}
                </p>
                <p className="text-sm text-cocoa font-medium">{site.tagline}</p>
              </div>
            </Link>
            <p className="text-sm sm:text-[15px] text-cocoa leading-relaxed max-w-md">
              وصفات بيتي مصرية مجربة بمقادير مظبوطة وخطوات بسيطة وفيديوهات قصيرة عشان
              أحلى سفرة بيتي كل يوم.
            </p>
            <a
              href={site.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors shadow-xs"
            >
              <Instagram className="w-4 h-4 shrink-0" />
              <span>تابعينا على إنستجرام</span>
              <span dir="ltr" className="font-sans text-xs bg-white/15 px-2 py-0.5 rounded-md">
                {site.instagramHandle}
              </span>
            </a>
            <WhatsAppLink />
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display font-bold text-base text-espresso">
              تصفحي المطبخ
            </h2>
            <ul className="space-y-2 text-sm font-medium text-cocoa">
              <li>
                <Link href="/" className="hover:text-clay transition-colors">
                  الصفحة الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-clay transition-colors">
                  كل التصنيفات
                </Link>
              </li>
              <li>
                <Link href="/recipes" className="hover:text-clay transition-colors">
                  كل الوصفات
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:text-clay transition-colors">
                  فيديوهات المطبخ
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-clay transition-colors">
                  دوري على وصفة
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-clay transition-colors">
                  عن المطبخ
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="font-display font-bold text-base text-espresso">
              التصنيفات
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-medium text-cocoa">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:text-clay transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-cocoa">
          <p>{site.footerNote}</p>
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-medium">
              © {new Date().getFullYear()} {site.name} —{" "}
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="text-clay font-bold hover:underline"
              >
                {site.instagramHandle}
              </a>
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-xs font-medium text-cocoa/80 hover:text-clay transition-colors"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>إدارة المطبخ</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
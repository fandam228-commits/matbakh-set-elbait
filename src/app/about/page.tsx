import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Instagram, Heart, Utensils, PlayCircle } from "lucide-react";
import { getLiveSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSite();
  return {
    title: "عن المطبخ",
    description: `تعرّفي على حكاية ${site.name} — وصفات أكل بيتي مصري على أصوله بمقادير مجربة.`,
  };
}

export default async function AboutPage() {
  const site = await getLiveSite();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs sm:text-sm font-display font-bold text-clay">
            {site.tagline}
          </p>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-espresso leading-tight">
            {site.about.title}
          </h1>
          <p className="text-base sm:text-lg font-medium text-espresso leading-relaxed">
            {site.about.lead}
          </p>
          <div className="space-y-3 text-base text-cocoa leading-relaxed">
            {site.about.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border-2 border-beige shadow-[0_18px_40px_-20px_rgba(59,36,22,0.24)] bg-cream-soft">
            <Image
              src={site.hero.image}
              alt={site.hero.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {site.about.values.map((val, idx) => {
          const Icon = idx === 0 ? Heart : idx === 1 ? Utensils : PlayCircle;
          return (
            <div
              key={val.title}
              className="bg-cream-card border border-beige rounded-2xl p-6 space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-clay-soft text-clay flex items-center justify-center">
                <Icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display font-extrabold text-lg text-espresso">
                {val.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-cocoa leading-relaxed">
                {val.description}
              </p>
            </div>
          );
        })}
      </section>

      <section className="bg-cream-soft border border-beige rounded-3xl p-7 sm:p-10 text-center space-y-4">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-espresso">
          خلّيكي قريبة من مطبخ ست البيت
        </h2>
        <p className="text-base text-cocoa max-w-xl mx-auto leading-relaxed">
          بنشارك كل يوم أفكار غدا وعشا وريلز قصيرة من المطبخ على إنستجرام{" "}
          <span dir="ltr" className="font-bold text-espresso">
            {site.instagramHandle}
          </span>
          .
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors"
          >
            <Instagram className="w-4 h-4" />
            <span>تابعينا على إنستجرام</span>
          </a>
          <Link
            href="/recipes"
            className="inline-flex items-center px-6 h-12 rounded-xl bg-cream-card border border-beige text-espresso font-display font-bold text-sm hover:border-clay hover:text-clay transition-colors"
          >
            تصفحي كل الوصفات
          </Link>
        </div>
      </section>
    </div>
  );
}
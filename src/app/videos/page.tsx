import type { Metadata } from "next";
import { Instagram } from "lucide-react";
import {
  getLiveCategories,
  getLiveRecipes,
  getLiveSite,
  getLiveVideos,
} from "@/lib/store";
import { VideosGallery } from "@/components/VideosGallery";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSite();
  return {
    title: "فيديوهات المطبخ",
    description: `شوفي وصفات ${site.name} بالفيديو خطوة بخطوة — ريلز قصيرة وسريعة لأحلى الأكلات المصرية البيتي.`,
  };
}

export default async function VideosPage() {
  const [site, videos, recipes, categories] = await Promise.all([
    getLiveSite(),
    getLiveVideos(),
    getLiveRecipes(),
    getLiveCategories(),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="bg-cream-soft/85 border border-beige rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs sm:text-sm font-display font-bold text-clay">
            شوفي الوصفة بالفيديو
          </p>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-espresso">
            فيديوهات المطبخ
          </h1>
          <p className="text-base text-cocoa leading-relaxed">
            فيديوهات قصيرة وواضحة من جوه مطبخ ست البيت عشان تشوفي القوام واللون
            والتكات بنفسك قبل ما تبدئي تطبخي.
          </p>
        </div>

        <a
          href={site.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 h-12 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors shrink-0"
        >
          <Instagram className="w-4 h-4" />
          <span>شوفي كل الريلز على إنستجرام</span>
        </a>
      </div>

      <VideosGallery
        items={videos}
        recipes={recipes}
        categories={categories}
        showFilters
      />
    </div>
  );
}
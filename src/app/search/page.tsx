import { Suspense } from "react";
import type { Metadata } from "next";
import { getLiveCategories, getLiveRecipes, getLiveSite } from "@/lib/store";
import { SearchExplorer } from "@/components/SearchExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSite();
  return {
    title: "دوري على وصفة",
    description: `ابحثي في وصفات ${site.name} بالاسم أو بالمكوّن اللي موجود في مطبخك دلوقتي.`,
  };
}

export default async function SearchPage() {
  const [recipes, categories, site] = await Promise.all([
    getLiveRecipes(),
    getLiveCategories(),
    getLiveSite(),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs sm:text-sm font-display font-bold text-clay">
          بحث فوري في كل الوصفات
        </p>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-espresso">
          دوري على وصفة
        </h1>
        <p className="text-base text-cocoa leading-relaxed">
          اكتبي اسم الأكلة (زي محشي أو كشري) أو حتى مكوّن واحد (زي ثوم، قشطة، عدس)
          وهتظهرلك الوصفات فورًا.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="py-12 text-center text-cocoa font-display font-bold">
            جاري تجهيز البحث...
          </div>
        }
      >
        <SearchExplorer
          mode="search"
          recipes={recipes}
          categories={categories}
          site={site}
        />
      </Suspense>
    </div>
  );
}
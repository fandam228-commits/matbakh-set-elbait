import { Suspense } from "react";
import type { Metadata } from "next";
import { site } from "@/lib/data";
import { SearchExplorer } from "@/components/SearchExplorer";

export const metadata: Metadata = {
  title: "كل الوصفات",
  description: `تصفحي كل وصفات ${site.name} البيتي المصرية — محشي، ملوخية، كشري، حواوشي، بسبوسة، كنافة وأكتر بمقادير وخطوات كاملة.`,
};

export default function RecipesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs sm:text-sm font-display font-bold text-clay">
          مكتبة وصفاتنا البيتي
        </p>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-espresso">
          كل الوصفات
        </h1>
        <p className="text-base text-cocoa leading-relaxed">
          اختاري التصنيف أو دوري باسم الأكلة أو أي مكوّن موجود في مطبخك دلوقتي.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="py-12 text-center text-cocoa font-display font-bold">
            جاري تحميل الوصفات...
          </div>
        }
      >
        <SearchExplorer mode="all-recipes" />
      </Suspense>
    </div>
  );
}
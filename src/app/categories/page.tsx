import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getRecipesByCategory } from "@/lib/data";
import { getLiveCategories, getLiveRecipes, getLiveSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSite();
  return {
    title: "التصنيفات",
    description: `تصفحي كل تصنيفات ${site.name}: أكلات مصرية، أكلات شرقية، حلويات، مشروبات، فطار، عشاء، معجنات، وشوربات.`,
  };
}

export default async function CategoriesPage() {
  const [categories, recipes] = await Promise.all([
    getLiveCategories(),
    getLiveRecipes(),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs sm:text-sm font-display font-bold text-clay">
          اختاري القسم اللي نفسك فيه
        </p>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-espresso">
          تصنيفات مطبخ ست البيت
        </h1>
        <p className="text-base text-cocoa leading-relaxed">
          كل وصفاتنا متقسمة بوضوح عشان تلاقي فكرة الغدا أو الحلو أو الفطار في ثواني.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => {
          const count = getRecipesByCategory(cat.slug, recipes).length;
          return (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col bg-cream-card border border-beige rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-clay/60 hover:shadow-[0_14px_28px_-14px_rgba(59,36,22,0.18)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-soft">
                <Image
                  src={cat.image}
                  alt={cat.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex flex-col flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-extrabold text-lg text-espresso group-hover:text-clay transition-colors">
                    {cat.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-saffron-soft text-espresso text-xs font-display font-bold">
                    {count} {count === 1 ? "وصفة" : "وصفات"}
                  </span>
                </div>
                <p className="text-sm text-cocoa leading-relaxed line-clamp-2">
                  {cat.shortDescription}
                </p>
                <span className="mt-auto pt-2 inline-flex items-center gap-1 text-xs font-display font-bold text-clay">
                  <span>تصفحي القسم</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
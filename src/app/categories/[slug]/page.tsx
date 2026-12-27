import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getCategoryBySlug, getRecipesByCategory } from "@/lib/data";
import { getLiveCategories, getLiveRecipes, getLiveSite } from "@/lib/store";
import { CategoryBrowser } from "@/components/CategoryBrowser";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [categories, site] = await Promise.all([
    getLiveCategories(),
    getLiveSite(),
  ]);
  const category = getCategoryBySlug(slug, categories);
  if (!category) return { title: "التصنيف غير موجود" };

  return {
    title: category.name,
    description: `${category.shortDescription} — وصفات ${category.name} من ${site.name}.`,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, recipes] = await Promise.all([
    getLiveCategories(),
    getLiveRecipes(),
  ]);
  const category = getCategoryBySlug(slug, categories);
  if (!category) notFound();

  const categoryRecipes = getRecipesByCategory(category.slug, recipes);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <nav
        aria-label="مسار الصفحة"
        className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-cocoa"
      >
        <Link href="/" className="hover:text-clay transition-colors">
          الرئيسية
        </Link>
        <ChevronLeft className="w-4 h-4 text-cocoa/60" aria-hidden="true" />
        <Link href="/categories" className="hover:text-clay transition-colors">
          التصنيفات
        </Link>
        <ChevronLeft className="w-4 h-4 text-cocoa/60" aria-hidden="true" />
        <span className="text-espresso font-bold">{category.name}</span>
      </nav>

      <div className="bg-cream-soft/85 border border-beige rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-saffron text-espresso text-xs font-display font-bold">
          {categoryRecipes.length}{" "}
          {categoryRecipes.length === 1 ? "وصفة بيتي" : "وصفات بيتي"}
        </div>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-espresso">
          {category.name}
        </h1>
        <p className="text-base sm:text-lg text-cocoa leading-relaxed max-w-2xl">
          {category.shortDescription}
        </p>
      </div>

      <CategoryBrowser category={category} categoryRecipes={categoryRecipes} />

      <section className="pt-6 border-t border-beige space-y-4">
        <h2 className="font-display font-extrabold text-lg sm:text-xl text-espresso">
          تصفحي تصنيفات تانية
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {categories
            .filter((c) => c.slug !== category.slug)
            .map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="px-4 py-2.5 rounded-xl bg-cream-card border border-beige text-sm font-display font-bold text-espresso hover:border-clay hover:text-clay transition-colors"
              >
                {cat.name}
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
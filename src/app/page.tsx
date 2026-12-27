import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Instagram, Flame, PlayCircle } from "lucide-react";
import { getFeaturedRecipes, getRecipesByCategory } from "@/lib/data";
import {
  getLiveCategories,
  getLiveRecipes,
  getLiveSite,
  getLiveVideos,
} from "@/lib/store";
import { SearchHeroForm } from "@/components/SearchHeroForm";
import { RecipeCard } from "@/components/RecipeCard";
import { VideosGallery } from "@/components/VideosGallery";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [site, categories, recipes, videos] = await Promise.all([
    getLiveSite(),
    getLiveCategories(),
    getLiveRecipes(),
    getLiveVideos(),
  ]);
  const featuredRecipes = getFeaturedRecipes(recipes);

  return (
    <div>
      <section className="relative border-b border-beige bg-cream">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-saffron-soft border border-saffron/45 text-espresso font-display font-bold text-xs sm:text-sm">
                <Flame className="w-4 h-4 text-clay shrink-0" aria-hidden="true" />
                <span>{site.hero.badge}</span>
              </div>

              <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-[46px] leading-[1.22] text-espresso">
                {site.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-cocoa leading-relaxed max-w-xl">
                {site.hero.subtitle}
              </p>

              <SearchHeroForm recipes={recipes} categories={categories} site={site} />
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="relative rounded-3xl overflow-hidden border-2 border-beige bg-cream-soft shadow-[0_20px_48px_-20px_rgba(59,36,22,0.28)] aspect-[4/3] sm:aspect-[16/11]">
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
          </div>
        </div>
      </section>

      <section
        aria-labelledby="categories-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7 sm:mb-9">
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm font-display font-bold text-clay">
              اختاري اللي على بالك النهاردة
            </p>
            <h2
              id="categories-heading"
              className="font-display font-extrabold text-2xl sm:text-3xl text-espresso"
            >
              التصنيفات
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 font-display font-bold text-sm sm:text-base text-clay hover:text-clay-dark transition-colors min-h-[40px]"
          >
            <span>كل التصنيفات</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5">
          {categories.map((cat) => {
            const count = getRecipesByCategory(cat.slug, recipes).length;
            return (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="group bg-cream-card border border-beige rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-clay/60 hover:shadow-[0_12px_26px_-12px_rgba(59,36,22,0.16)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-soft">
                  <Image
                    src={cat.image}
                    alt={cat.imageAlt}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-3 sm:p-4 text-center space-y-0.5">
                  <h3 className="font-display font-extrabold text-sm sm:text-base text-espresso group-hover:text-clay transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs font-medium text-cocoa">
                    {count} {count === 1 ? "وصفة" : "وصفات"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="featured-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7 sm:mb-9">
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm font-display font-bold text-clay">
              أشهر أكلاتنا المجربة والمضمونة
            </p>
            <h2
              id="featured-heading"
              className="font-display font-extrabold text-2xl sm:text-3xl text-espresso"
            >
              وصفات مختارة ليكي
            </h2>
          </div>
          <Link
            href="/recipes"
            className="inline-flex items-center gap-1.5 font-display font-bold text-sm sm:text-base text-clay hover:text-clay-dark transition-colors min-h-[40px]"
          >
            <span>شوفي كل الوصفات ({recipes.length})</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {featuredRecipes.map((recipe) => (
            <RecipeCard key={recipe.slug} recipe={recipe} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="videos-heading"
        className="warm-paper-band border-y border-beige py-12 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7 sm:mb-9">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-clay">
                <PlayCircle className="w-4 h-4" aria-hidden="true" />
                <span>شوفي الوصفة بالفيديو خطوة بخطوة</span>
              </p>
              <h2
                id="videos-heading"
                className="font-display font-extrabold text-2xl sm:text-3xl text-espresso"
              >
                فيديوهات المطبخ
              </h2>
            </div>
            <Link
              href="/videos"
              className="inline-flex items-center gap-1.5 font-display font-bold text-sm sm:text-base text-clay hover:text-clay-dark transition-colors min-h-[40px]"
            >
              <span>كل الفيديوهات ({videos.length})</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <VideosGallery items={videos.slice(0, 6)} recipes={recipes} categories={categories} />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16">
        <div className="bg-cream-card border-2 border-beige rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-right">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs sm:text-sm font-display font-bold text-clay">
              تابعينا يوم بيوم من جوه المطبخ
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-espresso">
              وصفات جديدة كل أسبوع على إنستجرام
            </h2>
            <p className="text-sm sm:text-base text-cocoa leading-relaxed">
              تكات سريعة، ريلز قصيرة، وأفكار غدا وعشا بيتي على صفحتنا الرسمية{" "}
              <span dir="ltr" className="font-bold text-espresso">
                {site.instagramHandle}
              </span>
              .
            </p>
          </div>
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-7 h-13 rounded-2xl bg-clay text-white font-display font-bold text-base hover:bg-clay-dark transition-colors shadow-xs shrink-0"
          >
            <Instagram className="w-5 h-5" />
            <span>روحي لصفحة إنستجرام</span>
          </a>
        </div>
      </section>
    </div>
  );
}
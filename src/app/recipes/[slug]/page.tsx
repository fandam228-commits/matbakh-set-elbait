import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronLeft,
  Clock,
  Flame,
  Users,
  Sparkles,
  PlayCircle,
  Instagram,
  ChefHat,
  Utensils,
} from "lucide-react";
import {
  getCategoryBySlug,
  getRecipeBySlug,
  getSimilarRecipes,
  toIsoDuration,
} from "@/lib/data";
import { getLiveCategories, getLiveRecipes, getLiveSite } from "@/lib/store";
import { IngredientsChecklist } from "@/components/IngredientsChecklist";
import { VideoEmbedPlayer } from "@/components/VideoEmbedPlayer";
import { RecipeCard } from "@/components/RecipeCard";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [recipes, site] = await Promise.all([getLiveRecipes(), getLiveSite()]);
  const recipe = getRecipeBySlug(slug, recipes);
  if (!recipe) return { title: "الوصفة غير موجودة" };

  return {
    title: `طريقة عمل ${recipe.title}`,
    description: `${recipe.description} وقت التحضير ${recipe.prepTimeLabel} ووقت الطبخ ${recipe.cookTimeLabel} — ${recipe.servings}.`,
    openGraph: {
      title: `طريقة عمل ${recipe.title} | ${site.name}`,
      description: recipe.description,
      url: `${site.siteUrl}/recipes/${recipe.slug}`,
      images: [{ url: recipe.image, alt: recipe.imageAlt }],
      type: "article",
      locale: "ar_EG",
    },
    twitter: {
      card: "summary_large_image",
      title: `طريقة عمل ${recipe.title} | ${site.name}`,
      description: recipe.description,
      images: [recipe.image],
    },
  };
}

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [recipes, categories, site] = await Promise.all([
    getLiveRecipes(),
    getLiveCategories(),
    getLiveSite(),
  ]);
  const recipe = getRecipeBySlug(slug, recipes);
  if (!recipe) notFound();

  const category = getCategoryBySlug(recipe.category, categories);
  const similarRecipes = getSimilarRecipes(recipe, 3, recipes);
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
  const imageFullUrl = recipe.image.startsWith("http")
    ? recipe.image
    : `${site.siteUrl}${recipe.image}`;

  const recipeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.description,
    image: [imageFullUrl],
    author: {
      "@type": "Person",
      name: site.name,
      sameAs: site.instagramUrl,
    },
    prepTime: toIsoDuration(recipe.prepMinutes),
    cookTime: toIsoDuration(recipe.cookMinutes),
    totalTime: toIsoDuration(totalMinutes),
    recipeYield: recipe.servings,
    recipeCategory: category?.name ?? "أكلات مصرية",
    recipeCuisine: "المطبخ المصري",
    recipeIngredient: recipe.ingredients.map((i) => `${i.amount} ${i.item}`),
    recipeInstructions: recipe.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: `الخطوة ${index + 1}`,
      text: step,
    })),
    video: {
      "@type": "VideoObject",
      name: recipe.video.title,
      description: recipe.description,
      thumbnailUrl: imageFullUrl,
      contentUrl: recipe.video.embedUrl,
      embedUrl: recipe.video.embedUrl,
    },
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(recipeJsonLd) }}
      />

      <nav
        aria-label="مسار الوصفة"
        className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-cocoa"
      >
        <Link href="/" className="hover:text-clay transition-colors">
          الرئيسية
        </Link>
        <ChevronLeft className="w-4 h-4 text-cocoa/60" aria-hidden="true" />
        {category ? (
          <>
            <Link
              href={`/categories/${category.slug}`}
              className="hover:text-clay transition-colors"
            >
              {category.name}
            </Link>
            <ChevronLeft className="w-4 h-4 text-cocoa/60" aria-hidden="true" />
          </>
        ) : null}
        <span className="text-espresso font-bold">{recipe.title}</span>
      </nav>

      <header className="space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {category ? (
              <Link
                href={`/categories/${category.slug}`}
                className="inline-flex items-center px-3 py-1 rounded-full bg-cream-soft border border-beige text-xs font-display font-bold text-espresso hover:border-clay hover:text-clay transition-colors"
              >
                {category.name}
              </Link>
            ) : null}
            {recipe.badge ? (
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-display font-bold ${
                  recipe.badge === "حلو النهاردة"
                    ? "bg-saffron text-espresso"
                    : "bg-clay-soft text-clay"
                }`}
              >
                {recipe.badge}
              </span>
            ) : null}
          </div>

          <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-[44px] leading-tight text-espresso">
            {recipe.title}
          </h1>

          <p className="text-base sm:text-lg text-cocoa leading-relaxed max-w-3xl">
            {recipe.description}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="bg-cream-card border border-beige rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-right">
            <div className="w-10 h-10 rounded-xl bg-clay-soft text-clay flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-cocoa">
                وقت التحضير
              </p>
              <p className="font-display font-extrabold text-sm sm:text-base text-espresso">
                {recipe.prepTimeLabel}
              </p>
            </div>
          </div>

          <div className="bg-cream-card border border-beige rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-right">
            <div className="w-10 h-10 rounded-xl bg-saffron-soft text-espresso flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-clay" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-cocoa">
                وقت الطبخ
              </p>
              <p className="font-display font-extrabold text-sm sm:text-base text-espresso">
                {recipe.cookTimeLabel}
              </p>
            </div>
          </div>

          <div className="bg-cream-card border border-beige rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-right">
            <div className="w-10 h-10 rounded-xl bg-cream-soft text-clay flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-cocoa">
                عدد الأشخاص
              </p>
              <p className="font-display font-extrabold text-sm sm:text-base text-espresso">
                {recipe.servings}
              </p>
            </div>
          </div>
        </div>

        <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden border-2 border-beige bg-cream-soft shadow-[0_20px_44px_-22px_rgba(59,36,22,0.28)]">
          <Image
            src={recipe.image}
            alt={recipe.imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 960px"
            className="object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="#ingredients"
            className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-cream-card border border-beige text-sm font-display font-bold text-espresso hover:border-clay hover:text-clay transition-colors"
          >
            <Utensils className="w-4 h-4 text-clay" />
            <span>المقادير</span>
          </a>
          <a
            href="#steps"
            className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-cream-card border border-beige text-sm font-display font-bold text-espresso hover:border-clay hover:text-clay transition-colors"
          >
            <ChefHat className="w-4 h-4 text-clay" />
            <span>الطريقة</span>
          </a>
          <a
            href="#recipe-video"
            className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-clay text-white text-sm font-display font-bold hover:bg-clay-dark transition-colors"
          >
            <PlayCircle className="w-4 h-4" />
            <span>شوفي الوصفة بالفيديو</span>
          </a>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section
          id="ingredients"
          aria-labelledby="ingredients-heading"
          className="scroll-mt-24 lg:col-span-5 bg-cream-card border border-beige rounded-3xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-beige">
            <h2
              id="ingredients-heading"
              className="font-display font-extrabold text-xl sm:text-2xl text-espresso"
            >
              المقادير
            </h2>
            <span className="text-xs font-display font-bold text-cocoa">
              {recipe.ingredients.length} مكوّن
            </span>
          </div>
          <p className="text-xs text-cocoa">
            تقدري تضغطي على أي مكوّن عشان تعلمي عليه وإنتي بتجهزيه في المطبخ.
          </p>
          <IngredientsChecklist ingredients={recipe.ingredients} />
        </section>

        <section
          id="steps"
          aria-labelledby="steps-heading"
          className="scroll-mt-24 lg:col-span-7 space-y-6"
        >
          <div className="bg-cream-card border border-beige rounded-3xl p-5 sm:p-7 space-y-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-beige">
              <h2
                id="steps-heading"
                className="font-display font-extrabold text-xl sm:text-2xl text-espresso"
              >
                الطريقة
              </h2>
              <span className="text-xs font-display font-bold text-cocoa">
                {recipe.steps.length} خطوات
              </span>
            </div>

            <ol className="space-y-5">
              {recipe.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3.5 sm:gap-4">
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-clay text-white font-display font-black text-base sm:text-lg flex items-center justify-center shrink-0 mt-0.5 shadow-xs"
                  >
                    {index + 1}
                  </span>
                  <p className="text-[15px] sm:text-base lg:text-[17px] text-espresso leading-[1.85] pt-0.5">
                    {step}
                  </p>
                </li>
              ))}
            </ol>

            {recipe.tip ? (
              <div className="mt-6 bg-saffron-soft/75 border border-saffron/55 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                <Sparkles
                  className="w-5 h-5 text-clay shrink-0 mt-1"
                  aria-hidden="true"
                />
                <p className="text-sm sm:text-base font-medium text-espresso leading-relaxed">
                  {recipe.tip}
                </p>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <section
        id="recipe-video"
        aria-labelledby="recipe-video-heading"
        className="scroll-mt-24 space-y-4 pt-2"
      >
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-display font-bold text-clay">
            خطوة بخطوة قدامك
          </p>
          <h2
            id="recipe-video-heading"
            className="font-display font-extrabold text-2xl sm:text-3xl text-espresso"
          >
            شوفي الوصفة بالفيديو
          </h2>
        </div>

        <VideoEmbedPlayer
          title={recipe.video.title}
          embedUrl={recipe.video.embedUrl}
          instagramUrl={recipe.video.instagramUrl}
          thumbnail={recipe.image}
          thumbnailAlt={recipe.imageAlt}
          duration={recipe.video.duration}
          steps={recipe.steps}
        />
      </section>

      <section className="bg-cream-card border border-beige rounded-3xl p-6 sm:p-8 text-center space-y-4">
        <h2 className="font-display font-extrabold text-xl sm:text-2xl text-espresso">
          تابعينا على إنستجرام
        </h2>
        <p className="text-sm sm:text-base text-cocoa">
          وصفات وريلز جديدة من المطبخ على{" "}
          <span dir="ltr" className="font-bold text-espresso">
            {site.instagramHandle}
          </span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors"
          >
            <Instagram className="w-4 h-4" />
            <span>تابعينا على إنستجرام</span>
          </a>
          <WhatsAppLink />
        </div>
      </section>

      <section
        aria-labelledby="similar-heading"
        className="pt-8 border-t border-beige space-y-6"
      >
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-display font-bold text-clay">
            أكلات تانية هتعجبك
          </p>
          <h2
            id="similar-heading"
            className="font-display font-extrabold text-2xl sm:text-3xl text-espresso"
          >
            وصفات مشابهة
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {similarRecipes.map((sim) => (
            <RecipeCard key={sim.slug} recipe={sim} />
          ))}
        </div>
      </section>
    </article>
  );
}
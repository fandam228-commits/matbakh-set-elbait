import recipesData from "@data/recipes.json";
import categoriesData from "@data/categories.json";
import videosData from "@data/videos.json";
import siteData from "@data/site.json";

export interface Ingredient {
  item: string;
  amount: string;
}

export interface RecipeVideo {
  title: string;
  embedUrl: string;
  platform: "instagram" | "youtube";
  duration: string;
  instagramUrl: string;
}

export interface Recipe {
  slug: string;
  title: string;
  category: string;
  additionalCategories?: string[];
  subcategories: string[];
  description: string;
  image: string;
  imageAlt: string;
  prepMinutes: number;
  cookMinutes: number;
  prepTimeLabel: string;
  cookTimeLabel: string;
  totalTimeLabel: string;
  servings: string;
  servingsCount: number;
  badge: "الأكثر مشاهدة" | "حلو النهاردة" | null;
  featured: boolean;
  ingredients: Ingredient[];
  steps: string[];
  tip?: string;
  video: RecipeVideo;
}

export interface Category {
  slug: string;
  name: string;
  shortDescription: string;
  image: string;
  imageAlt: string;
  subFilters: string[];
}

export interface KitchenVideo {
  id: string;
  title: string;
  recipeSlug: string;
  category: string;
  thumbnail: string;
  thumbnailAlt: string;
  duration: string;
  platform: "instagram" | "youtube";
  embedUrl: string;
  instagramUrl: string;
  summary: string;
}

export const site = siteData;
export const categories = categoriesData as Category[];
export const recipes = recipesData as Recipe[];
export const videos = videosData as KitchenVideo[];

const categoryMap = new Map<string, Category>(
  categories.map((cat) => [cat.slug, cat])
);

const recipeMap = new Map<string, Recipe>(
  recipes.map((recipe) => [recipe.slug, recipe])
);

export function getCategoryBySlug(slug: string): Category | undefined {
  return categoryMap.get(slug);
}

export function getRecipeBySlug(slug: string): Recipe | undefined {
  return recipeMap.get(slug);
}

export function getRecipesByCategory(categorySlug: string): Recipe[] {
  return recipes.filter(
    (r) =>
      r.category === categorySlug ||
      (r.additionalCategories?.includes(categorySlug) ?? false)
  );
}

export function getFeaturedRecipes(): Recipe[] {
  const featured = recipes.filter((r) => r.featured);
  return featured.length > 0 ? featured : recipes.slice(0, 6);
}

export function getSimilarRecipes(recipe: Recipe, count = 3): Recipe[] {
  const sameCategory = recipes.filter(
    (r) =>
      r.slug !== recipe.slug &&
      (r.category === recipe.category ||
        r.additionalCategories?.includes(recipe.category))
  );
  const others = recipes.filter(
    (r) =>
      r.slug !== recipe.slug &&
      !sameCategory.some((sc) => sc.slug === r.slug)
  );
  return [...sameCategory, ...others].slice(0, count);
}

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SearchMatch {
  recipe: Recipe;
  matchedIngredient?: string;
}

export function searchRecipes(
  query: string,
  sourceRecipes: Recipe[] = recipes
): SearchMatch[] {
  const normalized = normalizeArabic(query);
  if (!normalized) {
    return sourceRecipes.map((recipe) => ({ recipe }));
  }

  const terms = normalized.split(" ").filter(Boolean);
  const scored: Array<SearchMatch & { score: number }> = [];

  for (const recipe of sourceRecipes) {
    const categoryName = getCategoryBySlug(recipe.category)?.name ?? "";
    const titleNorm = normalizeArabic(recipe.title);
    const metaNorm = normalizeArabic(
      `${categoryName} ${recipe.subcategories.join(" ")}`
    );
    const descNorm = normalizeArabic(recipe.description);
    const ingredientStrings = recipe.ingredients.map((ing) => ({
      raw: ing.item,
      norm: normalizeArabic(`${ing.item} ${ing.amount}`),
    }));
    const fullText = `${titleNorm} ${metaNorm} ${ingredientStrings
      .map((i) => i.norm)
      .join(" ")} ${descNorm}`;

    if (!terms.every((term) => fullText.includes(term))) continue;

    const titleHit = terms.every((t) => titleNorm.includes(t));
    const metaHit = terms.every((t) => (titleNorm + " " + metaNorm).includes(t));
    const matchedIng = ingredientStrings.find((ing) =>
      terms.some((term) => ing.norm.includes(term))
    );

    const score = titleHit ? 4 : metaHit ? 3 : matchedIng ? 2 : 1;
    scored.push({
      recipe,
      matchedIngredient: titleHit ? undefined : matchedIng?.raw,
      score,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map(({ recipe, matchedIngredient }) => ({
    recipe,
    matchedIngredient,
  }));
}

export type ParsedVideoEmbed =
  | { kind: "youtube"; iframeSrc: string; externalUrl: string }
  | { kind: "instagram"; iframeSrc: string; externalUrl: string }
  | { kind: "mp4"; src: string; externalUrl: string }
  | { kind: "preview"; externalUrl: string };

export function parseVideoEmbed(url: string, fallbackUrl?: string): ParsedVideoEmbed {
  const clean = (url || "").trim();
  const ext = fallbackUrl || clean || site.instagramUrl;

  if (!clean) {
    return { kind: "preview", externalUrl: ext };
  }

  if (/\.(mp4|webm)(\?.*)?$/i.test(clean)) {
    return { kind: "mp4", src: clean, externalUrl: ext };
  }

  const ytMatch = clean.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      kind: "youtube",
      iframeSrc: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
      externalUrl: clean,
    };
  }

  const igMatch = clean.match(/instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]+)/);
  if (igMatch) {
    return {
      kind: "instagram",
      iframeSrc: `https://www.instagram.com/${igMatch[1]}/${igMatch[2]}/embed/`,
      externalUrl: clean,
    };
  }

  return { kind: "preview", externalUrl: ext };
}

export function toIsoDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return "PT0M";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `PT${hrs}H${mins}M`;
  if (hrs > 0) return `PT${hrs}H`;
  return `PT${mins}M`;
}
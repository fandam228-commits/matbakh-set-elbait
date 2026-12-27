"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, UtensilsCrossed } from "lucide-react";
import {
  categories as defaultCategories,
  recipes as defaultRecipes,
  searchRecipes,
  site as defaultSite,
  type Category,
  type Recipe,
  type SiteConfig,
} from "@/lib/data";
import { RecipeCard } from "./RecipeCard";

interface SearchExplorerProps {
  mode?: "search" | "all-recipes";
  recipes?: Recipe[];
  categories?: Category[];
  site?: SiteConfig;
}

export function SearchExplorer({
  mode = "search",
  recipes = defaultRecipes,
  categories = defaultCategories,
  site = defaultSite,
}: SearchExplorerProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  function handleQueryChange(next: string) {
    setQuery(next);
    if (mode === "search") {
      const url = next.trim()
        ? `/search?q=${encodeURIComponent(next.trim())}`
        : "/search";
      router.replace(url, { scroll: false });
    }
  }

  const baseList = useMemo(() => {
    if (selectedCategory === "all") return recipes;
    return recipes.filter(
      (r) =>
        r.category === selectedCategory ||
        (r.additionalCategories?.includes(selectedCategory) ?? false)
    );
  }, [selectedCategory, recipes]);

  const matches = useMemo(
    () => searchRecipes(query, baseList, categories),
    [query, baseList, categories]
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="bg-cream-card border border-beige rounded-2xl p-4 sm:p-6 space-y-4 shadow-[0_10px_28px_-16px_rgba(59,36,22,0.14)]">
        <div className="relative">
          <Search
            className="w-5 h-5 text-clay absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="دوري باسم الوصفة أو أي مكوّن (محشي، ثوم، قشطة، عدس...)"
            aria-label="دوري باسم الوصفة أو المكوّن"
            className="w-full h-13 pr-12 pl-12 rounded-xl bg-cream border-2 border-beige text-base text-espresso placeholder:text-cocoa/75 focus:border-clay focus:outline-none transition-colors"
          />
          {query ? (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              aria-label="امسحي البحث"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-cocoa hover:text-clay hover:bg-cream-soft cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="تصفية حسب التصنيف"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`px-3.5 min-h-[40px] rounded-xl font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-clay text-white"
                : "bg-cream text-espresso border border-beige hover:border-clay hover:text-clay"
            }`}
          >
            كل التصنيفات
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                aria-pressed={active}
                className={`px-3.5 min-h-[40px] rounded-xl font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                  active
                    ? "bg-clay text-white"
                    : "bg-cream text-espresso border border-beige hover:border-clay hover:text-clay"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base font-medium text-cocoa">
        {query.trim() ? (
          <p role="status" aria-live="polite">
            {matches.length > 0
              ? `لقينا ${matches.length} ${
                  matches.length === 1 ? "وصفة" : "وصفات"
                } لـ «${query.trim()}»`
              : `ملقيناش نتائج لـ «${query.trim()}»`}
          </p>
        ) : (
          <p>معروض {matches.length} وصفة بيتي</p>
        )}

        {query || selectedCategory !== "all" ? (
          <button
            type="button"
            onClick={() => {
              handleQueryChange("");
              setSelectedCategory("all");
            }}
            className="text-sm text-clay font-display font-bold hover:underline cursor-pointer"
          >
            امسحي الفلاتر
          </button>
        ) : null}
      </div>

      {matches.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {matches.map(({ recipe, matchedIngredient }) => (
            <RecipeCard
              key={recipe.slug}
              recipe={recipe}
              matchedIngredient={matchedIngredient}
            />
          ))}
        </div>
      ) : (
        <div
          role="status"
          className="bg-cream-card border border-beige rounded-3xl p-8 sm:p-12 text-center space-y-5"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-saffron-soft text-clay flex items-center justify-center">
            <UtensilsCrossed className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-espresso">
              ملقيناش وصفة بالاسم ده يا ست الكل!
            </h2>
            <p className="text-sm sm:text-base text-cocoa leading-relaxed">
              جربي تدوري بكلمة أبسط أو بمكوّن موجود عندك في المطبخ (زي «ثوم»، «عدس»،
              «قشطة»، أو «لحمة»)، أو اختاري من الوصفات المحبوبة دي:
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {site.hero.quickSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  handleQueryChange(term);
                }}
                className="px-4 min-h-[40px] rounded-full bg-cream border border-beige text-sm font-display font-bold text-espresso hover:border-clay hover:text-clay hover:bg-clay-soft/40 transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
          <div className="pt-2">
            <Link
              href="/categories"
              className="inline-flex items-center justify-center px-6 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors"
            >
              تصفحي كل التصنيفات
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
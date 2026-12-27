"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, ArrowLeft } from "lucide-react";
import {
  categories as defaultCategories,
  recipes as defaultRecipes,
  searchRecipes,
  site as defaultSite,
  type Category,
  type Recipe,
  type SiteConfig,
} from "@/lib/data";

interface SearchHeroFormProps {
  recipes?: Recipe[];
  categories?: Category[];
  site?: SiteConfig;
}

export function SearchHeroForm({
  recipes = defaultRecipes,
  categories = defaultCategories,
  site = defaultSite,
}: SearchHeroFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const liveMatches = useMemo(() => {
    if (!query.trim()) return [];
    return searchRecipes(query, recipes, categories).slice(0, 4);
  }, [query, recipes, categories]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  return (
    <div className="w-full space-y-3.5">
      <div className="relative">
        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label="دوري على وصفة أو مكوّن"
          className="flex flex-col sm:flex-row gap-2.5 bg-cream-card p-2 rounded-2xl border-2 border-beige shadow-[0_10px_30px_-14px_rgba(59,36,22,0.18)] focus-within:border-clay transition-colors"
        >
          <div className="relative flex-1 flex items-center">
            <Search
              className="w-5 h-5 text-clay absolute right-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 180)}
              placeholder={site.hero.searchPlaceholder}
              aria-label="دوري على وصفة أو مكوّن"
              className="w-full h-12 pr-11 pl-3 bg-transparent text-base text-espresso placeholder:text-cocoa/75 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-12 px-6 rounded-xl bg-clay text-white font-display font-bold text-base hover:bg-clay-dark transition-colors shrink-0 cursor-pointer"
          >
            دوري على وصفة
          </button>
        </form>

        {focused && query.trim().length > 0 ? (
          <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-cream-card border border-beige rounded-2xl shadow-[0_18px_40px_-14px_rgba(59,36,22,0.22)] overflow-hidden">
            {liveMatches.length > 0 ? (
              <div>
                <ul className="divide-y divide-beige/70">
                  {liveMatches.map(({ recipe, matchedIngredient }) => (
                    <li key={recipe.slug}>
                      <Link
                        href={`/recipes/${recipe.slug}`}
                        className="flex items-center gap-3 p-3 hover:bg-cream-soft transition-colors"
                      >
                        <div className="relative w-14 h-11 rounded-lg overflow-hidden shrink-0 bg-cream-soft">
                          <Image
                            src={recipe.image}
                            alt={recipe.imageAlt}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display font-bold text-sm text-espresso truncate">
                            {recipe.title}
                          </p>
                          <p className="text-xs text-cocoa truncate">
                            {matchedIngredient
                              ? `بمكوّن: ${matchedIngredient}`
                              : `${recipe.totalTimeLabel} • ${recipe.servings}`}
                          </p>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-clay shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/search?q=${encodeURIComponent(query.trim())}`}
                  className="block text-center py-2.5 text-xs font-display font-bold text-clay bg-cream-soft/70 hover:bg-cream-soft transition-colors"
                >
                  شوفي كل نتائج البحث لـ «{query.trim()}»
                </Link>
              </div>
            ) : (
              <div className="p-4 text-center text-sm text-cocoa">
                ملقيناش وصفة لـ «{query.trim()}» — جربي كلمة تانية زي محشي أو ملوخية.
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-cocoa">جرّبي تدوري على:</span>
        {site.hero.quickSearches.map((term) => (
          <Link
            key={term}
            href={`/search?q=${encodeURIComponent(term)}`}
            className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-full bg-cream-card border border-beige text-xs sm:text-sm font-medium text-espresso hover:border-clay hover:text-clay hover:bg-clay-soft/40 transition-colors"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  );
}
"use client";

import { useState, useMemo } from "react";
import { Search, X, UtensilsCrossed } from "lucide-react";
import type { Category, Recipe } from "@/lib/data";
import { searchRecipes } from "@/lib/data";
import { RecipeCard } from "./RecipeCard";

interface CategoryBrowserProps {
  category: Category;
  categoryRecipes: Recipe[];
}

export function CategoryBrowser({
  category,
  categoryRecipes,
}: CategoryBrowserProps) {
  const [selectedSub, setSelectedSub] = useState<string>("الكل");
  const [query, setQuery] = useState<string>("");

  const filteredMatches = useMemo(() => {
    const bySub =
      selectedSub === "الكل"
        ? categoryRecipes
        : categoryRecipes.filter((r) => r.subcategories.includes(selectedSub));
    return searchRecipes(query, bySub);
  }, [categoryRecipes, selectedSub, query]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="bg-cream-card border border-beige rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search
            className="w-5 h-5 text-clay absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`دوري في ${category.name} بالاسم أو المكوّن...`}
            aria-label={`دوري في ${category.name}`}
            className="w-full h-12 pr-11 pl-11 rounded-xl bg-cream border border-beige text-base text-espresso placeholder:text-cocoa/75 focus:border-clay focus:outline-none transition-colors"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="امسحي البحث"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-cocoa hover:text-clay cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="فلاتر فرعية للتصنيف"
          className="flex flex-wrap items-center gap-2"
        >
          {category.subFilters.map((filterLabel) => {
            const active = selectedSub === filterLabel;
            return (
              <button
                key={filterLabel}
                type="button"
                onClick={() => setSelectedSub(filterLabel)}
                aria-pressed={active}
                className={`px-4 min-h-[42px] rounded-xl font-display font-bold text-sm transition-colors cursor-pointer ${
                  active
                    ? "bg-clay text-white shadow-xs"
                    : "bg-cream text-espresso border border-beige hover:border-clay hover:text-clay"
                }`}
              >
                {filterLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-cocoa font-medium">
        <p>
          {filteredMatches.length > 0
            ? `معروض ${filteredMatches.length} ${
                filteredMatches.length === 1 ? "وصفة" : "وصفات"
              } في «${selectedSub === "الكل" ? category.name : selectedSub}»`
            : "مفيش وصفات مطابقة دلوقتي"}
        </p>
        {(query || selectedSub !== "الكل") ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedSub("الكل");
            }}
            className="text-clay font-display font-bold hover:underline cursor-pointer"
          >
            اعرضي الكل
          </button>
        ) : null}
      </div>

      {filteredMatches.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {filteredMatches.map(({ recipe, matchedIngredient }) => (
            <RecipeCard
              key={recipe.slug}
              recipe={recipe}
              matchedIngredient={matchedIngredient}
            />
          ))}
        </div>
      ) : (
        <div className="bg-cream-card border border-beige rounded-2xl p-8 sm:p-12 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-saffron-soft text-clay flex items-center justify-center">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-espresso">
              ملقيناش وصفات مطابقة في القسم ده دلوقتي
            </h3>
            <p className="text-sm sm:text-base text-cocoa max-w-md mx-auto">
              جرّبي تختاري «الكل» أو امسحي كلمة البحث عشان تشوفي كل وصفات {category.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedSub("الكل");
            }}
            className="inline-flex items-center justify-center px-6 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors cursor-pointer"
          >
            شوفي كل وصفات {category.name}
          </button>
        </div>
      )}
    </div>
  );
}
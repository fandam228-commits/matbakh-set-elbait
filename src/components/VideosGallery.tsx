"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, BookOpen, Instagram } from "lucide-react";
import type { Category, KitchenVideo, Recipe } from "@/lib/data";
import { categories as defaultCategories, getRecipeBySlug, recipes as defaultRecipes } from "@/lib/data";
import { VideoEmbedPlayer } from "./VideoEmbedPlayer";

interface VideosGalleryProps {
  items: KitchenVideo[];
  showFilters?: boolean;
  recipes?: Recipe[];
  categories?: Category[];
}

export function VideosGallery({
  items,
  showFilters = false,
  recipes = defaultRecipes,
  categories = defaultCategories,
}: VideosGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeVideo, setActiveVideo] = useState<KitchenVideo | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveVideo(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeVideo]);

  const filteredVideos =
    selectedCategory === "all"
      ? items
      : items.filter((v) => v.category === selectedCategory);

  const usedCategorySlugs = Array.from(new Set(items.map((v) => v.category)));
  const filterCategories = categories.filter((c) =>
    usedCategorySlugs.includes(c.slug)
  );

  const activeRecipe = activeVideo
    ? getRecipeBySlug(activeVideo.recipeSlug, recipes)
    : undefined;

  return (
    <div className="space-y-6">
      {showFilters ? (
        <div
          role="group"
          aria-label="تصفية الفيديوهات حسب التصنيف"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`px-4 min-h-[42px] rounded-xl font-display font-bold text-sm transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-clay text-white"
                : "bg-cream-card text-espresso border border-beige hover:border-clay hover:text-clay"
            }`}
          >
            كل الفيديوهات
          </button>
          {filterCategories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                aria-pressed={active}
                className={`px-4 min-h-[42px] rounded-xl font-display font-bold text-sm transition-colors cursor-pointer ${
                  active
                    ? "bg-clay text-white"
                    : "bg-cream-card text-espresso border border-beige hover:border-clay hover:text-clay"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {filteredVideos.map((vid) => (
          <article
            key={vid.id}
            className="group flex flex-col bg-cream-card border border-beige rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-clay/50 hover:shadow-[0_14px_30px_-14px_rgba(59,36,22,0.18)]"
          >
            <Link
              href={`/recipes/${vid.recipeSlug}`}
              aria-label={vid.title}
              className="relative aspect-[16/10] w-full overflow-hidden bg-cream-soft text-right"
            >
              <Image
                src={vid.thumbnail}
                alt={vid.thumbnailAlt}
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 360px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </Link>

            <div className="flex flex-col flex-1 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-display font-bold text-cocoa">
                <span>شوفي الوصفة بالفيديو على إنستجرام</span>
              </div>

              <h3 className="font-display font-extrabold text-base sm:text-lg text-espresso leading-snug">
                <Link
                  href={`/recipes/${vid.recipeSlug}`}
                  className="text-right hover:text-clay transition-colors"
                >
                  {vid.title}
                </Link>
              </h3>

              <p className="text-sm text-cocoa line-clamp-2 leading-relaxed">
                {vid.summary}
              </p>

              <div className="mt-auto pt-3 border-t border-beige/70 flex items-center justify-between gap-2">
                <a
                  href={vid.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-clay hover:text-clay-dark min-h-[36px]"
                >
                  <Instagram className="w-4 h-4" />
                  <span>تابعينا على إنستجرام</span>
                </a>
                <Link
                  href={`/recipes/${vid.recipeSlug}`}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-espresso hover:text-clay transition-colors min-h-[36px]"
                >
                  <BookOpen className="w-4 h-4 text-cocoa" />
                  <span>المقادير والطريقة</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {activeVideo ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso/70 backdrop-blur-xs"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-3xl bg-cream rounded-3xl border border-beige p-4 sm:p-5 space-y-4 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-extrabold text-base sm:text-xl text-espresso">
                {activeVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="اقفلي الفيديو"
                className="w-11 h-11 rounded-xl border border-beige bg-cream-card flex items-center justify-center text-espresso hover:border-clay hover:text-clay shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <VideoEmbedPlayer
              title={activeVideo.title}
              embedUrl={activeVideo.embedUrl}
              instagramUrl={activeVideo.instagramUrl}
              thumbnail={activeVideo.thumbnail}
              thumbnailAlt={activeVideo.thumbnailAlt}
              duration={activeVideo.duration}
              steps={activeRecipe?.steps}
            />

            <div className="flex justify-end">
              <Link
                href={`/recipes/${activeVideo.recipeSlug}`}
                onClick={() => setActiveVideo(null)}
                className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>افتحي صفحة الوصفة بالمقادير</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
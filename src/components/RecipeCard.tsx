import Image from "next/image";
import Link from "next/link";
import { Clock, Users } from "lucide-react";
import type { Recipe } from "@/lib/data";

interface RecipeCardProps {
  recipe: Recipe;
  matchedIngredient?: string;
}

export function RecipeCard({ recipe, matchedIngredient }: RecipeCardProps) {
  const isDessertBadge = recipe.badge === "حلو النهاردة";

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="group flex flex-col bg-cream-card rounded-2xl border border-beige overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-clay/50 hover:shadow-[0_12px_28px_-10px_rgba(59,36,22,0.16)]"
    >
      {/* Pure food photograph — zero text or overlays on the photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-soft">
        <Image
          src={recipe.image}
          alt={recipe.imageAlt}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 360px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-3 sm:p-4">
        {recipe.badge ? (
          <div className="mb-1.5 sm:mb-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-display font-bold ${
                isDessertBadge
                  ? "bg-saffron text-espresso"
                  : "bg-clay-soft text-clay"
              }`}
            >
              {recipe.badge}
            </span>
          </div>
        ) : null}

        <h3 className="font-display font-extrabold text-[15px] sm:text-lg leading-snug text-espresso group-hover:text-clay transition-colors line-clamp-2">
          {recipe.title}
        </h3>

        <p className="hidden sm:block mt-1.5 text-sm text-cocoa line-clamp-2 leading-relaxed">
          {recipe.description}
        </p>

        {matchedIngredient ? (
          <p className="mt-1.5 text-xs font-medium text-clay bg-clay-soft/60 px-2 py-1 rounded-lg line-clamp-1">
            فيها: {matchedIngredient}
          </p>
        ) : null}

        <div className="mt-auto pt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-[13px] font-medium text-cocoa border-t border-beige/70">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 text-clay shrink-0" aria-hidden="true" />
            <span>{recipe.totalTimeLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Users className="w-3.5 h-3.5 text-clay shrink-0" aria-hidden="true" />
            <span>{recipe.servings}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
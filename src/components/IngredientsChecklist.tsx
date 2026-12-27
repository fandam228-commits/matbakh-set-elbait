"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { Ingredient } from "@/lib/data";

export function IngredientsChecklist({
  ingredients,
}: {
  ingredients: Ingredient[];
}) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  function toggle(index: number) {
    setChecked((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <ul className="divide-y divide-beige/70">
      {ingredients.map((ing, idx) => {
        const isDone = Boolean(checked[idx]);
        return (
          <li key={`${ing.item}-${idx}`}>
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-pressed={isDone}
              className="w-full text-right py-3 px-2 flex items-start justify-between gap-3 rounded-xl hover:bg-cream-soft/60 transition-colors cursor-pointer min-h-[48px]"
            >
              <span className="flex items-start gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className={`mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isDone
                      ? "bg-clay border-clay text-white"
                      : "border-beige bg-cream-card"
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : null}
                </span>
                <span
                  className={`text-[15px] sm:text-base leading-relaxed transition-colors ${
                    isDone ? "line-through text-cocoa/65" : "text-espresso font-medium"
                  }`}
                >
                  {ing.item}
                </span>
              </span>
              <span
                className={`shrink-0 text-xs sm:text-sm font-display font-bold px-2.5 py-1 rounded-lg ${
                  isDone
                    ? "bg-cream-soft text-cocoa/70"
                    : "bg-saffron-soft text-espresso"
                }`}
              >
                {ing.amount}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
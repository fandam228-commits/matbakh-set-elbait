import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { metric } from "@vercel/functions";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLiveRecipes, saveLiveRecipes } from "@/lib/store";
import {
  formatMinutesArabic,
  slugifyRecipeTitle,
  type Recipe,
} from "@/lib/data";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const recipes = await getLiveRecipes();
  return NextResponse.json({ recipes });
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }
    const body = (await request.json()) as Partial<Recipe> & {
      originalSlug?: string;
    };

    const title = (body.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "اكتبي اسم الوصفة الأول." },
        { status: 400 }
      );
    }

    const ingredients = (body.ingredients || []).filter(
      (i) => i && i.item?.trim()
    );
    const steps = (body.steps || []).map((s) => s.trim()).filter(Boolean);
    if (ingredients.length === 0 || steps.length === 0) {
      return NextResponse.json(
        { error: "لازم تضيفي مقادير وخطوات على الأقل عشان الوصفة تتحفظ." },
        { status: 400 }
      );
    }

    const recipes = await getLiveRecipes();
    const prepMinutes = Math.max(0, Number(body.prepMinutes) || 0);
    const cookMinutes = Math.max(0, Number(body.cookMinutes) || 0);
    const servingsCount = Math.max(1, Number(body.servingsCount) || 4);

    let slug = (body.slug || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!slug) slug = slugifyRecipeTitle(title);

    const existingIdx = body.originalSlug
      ? recipes.findIndex((r) => r.slug === body.originalSlug)
      : recipes.findIndex((r) => r.slug === slug);

    // Ensure unique slug when creating new recipe
    if (existingIdx === -1 && recipes.some((r) => r.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const cleanRecipe: Recipe = {
      slug,
      title,
      category: body.category || "egyptian-dishes",
      additionalCategories: Array.isArray(body.additionalCategories)
        ? body.additionalCategories.filter((c) => c && c !== body.category)
        : [],
      subcategories: Array.isArray(body.subcategories)
        ? body.subcategories.filter(Boolean)
        : [],
      description: (body.description || "").trim() || `وصفة ${title} البيتي على أصولها.`,
      image: (body.image || "").trim() || "/images/recipes/mahshi-moshakkal.jpg",
      imageAlt: (body.imageAlt || "").trim() || `طبق ${title} من مطبخ ست البيت`,
      prepMinutes,
      cookMinutes,
      prepTimeLabel:
        (body.prepTimeLabel || "").trim() || formatMinutesArabic(prepMinutes),
      cookTimeLabel:
        (body.cookTimeLabel || "").trim() || formatMinutesArabic(cookMinutes),
      totalTimeLabel:
        (body.totalTimeLabel || "").trim() ||
        formatMinutesArabic(prepMinutes + cookMinutes),
      servings: (body.servings || "").trim() || `${servingsCount} أشخاص`,
      servingsCount,
      badge:
        body.badge === "الأكثر مشاهدة" || body.badge === "حلو النهاردة"
          ? body.badge
          : null,
      featured: Boolean(body.featured),
      ingredients: ingredients.map((i) => ({
        item: i.item.trim(),
        amount: (i.amount || "حسب الرغبة").trim(),
      })),
      steps,
      tip: (body.tip || "").trim() || undefined,
      video: {
        title: (body.video?.title || "").trim() || `طريقة عمل ${title} بالفيديو`,
        embedUrl:
          (body.video?.embedUrl || "").trim() ||
          "https://www.instagram.com/matbakh_set_elbait/",
        platform:
          body.video?.embedUrl?.includes("youtu") ? "youtube" : "instagram",
        duration: (body.video?.duration || "").trim() || "01:30",
        instagramUrl:
          (body.video?.instagramUrl || "").trim() ||
          "https://www.instagram.com/matbakh_set_elbait/",
      },
    };

    const mode = existingIdx >= 0 ? "update" : "create";
    const nextList = [...recipes];
    if (existingIdx >= 0) {
      nextList[existingIdx] = cleanRecipe;
    } else {
      nextList.unshift(cleanRecipe);
    }

    await saveLiveRecipes(nextList);
    revalidatePath("/", "layout");
    metric("admin.recipe_saved", 1, { outcome: "success", mode });
    return NextResponse.json({ ok: true, recipe: cleanRecipe, mode });
  } catch (err) {
    metric("admin.recipe_saved", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "فشل حفظ الوصفة" },
      { status: 500 }
    );
  } finally {
    metric("admin.duration_ms", performance.now() - startedAt, { route: "recipes" });
  }
}
"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Upload, X, Save } from "lucide-react";
import type { Category, Ingredient, Recipe } from "@/lib/data";

interface RecipeEditorModalProps {
  recipe: Recipe | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (saved: Recipe, mode: "create" | "update") => void;
}

export function RecipeEditorModal({
  recipe,
  categories,
  onClose,
  onSaved,
}: RecipeEditorModalProps) {
  const isEdit = recipe !== null;
  const [title, setTitle] = useState(recipe?.title ?? "");
  const [slug, setSlug] = useState(recipe?.slug ?? "");
  const [category, setCategory] = useState(
    recipe?.category ?? categories[0]?.slug ?? "egyptian-dishes"
  );
  const [subcategories, setSubcategories] = useState<string[]>(
    recipe?.subcategories ?? []
  );
  const [description, setDescription] = useState(recipe?.description ?? "");
  const [image, setImage] = useState(
    recipe?.image ?? "/images/recipes/mahshi-moshakkal.jpg"
  );
  const [imageAlt, setImageAlt] = useState(recipe?.imageAlt ?? "");
  const [prepMinutes, setPrepMinutes] = useState(recipe?.prepMinutes ?? 20);
  const [cookMinutes, setCookMinutes] = useState(recipe?.cookMinutes ?? 30);
  const [servingsCount, setServingsCount] = useState(recipe?.servingsCount ?? 4);
  const [servings, setServings] = useState(recipe?.servings ?? "4 أشخاص");
  const [badge, setBadge] = useState<string>(recipe?.badge ?? "");
  const [featured, setFeatured] = useState(recipe?.featured ?? false);
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    recipe?.ingredients?.length
      ? recipe.ingredients
      : [{ item: "", amount: "" }]
  );
  const [steps, setSteps] = useState<string[]>(
    recipe?.steps?.length ? recipe.steps : [""]
  );
  const [tip, setTip] = useState(recipe?.tip ?? "");
  const [videoTitle, setVideoTitle] = useState(recipe?.video?.title ?? "");
  const [videoUrl, setVideoUrl] = useState(
    recipe?.video?.embedUrl ?? "https://www.instagram.com/matbakh_set_elbait/"
  );
  const [videoDuration, setVideoDuration] = useState(
    recipe?.video?.duration ?? "01:30"
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeCategory = categories.find((c) => c.slug === category);
  const availableSubs = (activeCategory?.subFilters ?? []).filter(
    (s) => s !== "الكل"
  );

  function toggleSub(sub: string) {
    setSubcategories((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "فشل رفع الصورة");
      } else {
        setImage(data.url);
      }
    } catch {
      setError("حصل خطأ أثناء رفع الصورة");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalSlug: recipe?.slug,
          slug: slug.trim() || undefined,
          title,
          category,
          subcategories,
          description,
          image,
          imageAlt: imageAlt || `طبق ${title}`,
          prepMinutes: Number(prepMinutes) || 0,
          cookMinutes: Number(cookMinutes) || 0,
          servingsCount: Number(servingsCount) || 4,
          servings: servings || `${servingsCount} أشخاص`,
          badge: badge || null,
          featured,
          ingredients,
          steps,
          tip,
          video: {
            title: videoTitle || `طريقة عمل ${title} بالفيديو`,
            embedUrl: videoUrl,
            duration: videoDuration,
            instagramUrl: videoUrl.includes("instagram.com")
              ? videoUrl
              : "https://www.instagram.com/matbakh_set_elbait/",
          },
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        recipe?: Recipe;
        mode?: "create" | "update";
        error?: string;
      };
      if (!res.ok || !data.recipe) {
        setError(data.error || "تعذر حفظ الوصفة");
        setSaving(false);
        return;
      }
      onSaved(data.recipe, data.mode || (isEdit ? "update" : "create"));
    } catch {
      setError("حصل خطأ في الاتصال أثناء الحفظ");
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? "تعديل وصفة" : "إضافة وصفة جديدة"}
      className="fixed inset-0 z-50 bg-espresso/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-cream border-2 border-beige rounded-3xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 bg-cream-card border-b border-beige flex items-center justify-between gap-3">
          <h2 className="font-display font-black text-xl text-espresso">
            {isEdit ? `تعديل وصفة: ${recipe.title}` : "إضافة وصفة جديدة"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-10 h-10 rounded-xl border border-beige bg-cream flex items-center justify-center text-espresso hover:border-clay hover:text-clay cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6"
        >
          {error ? (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-clay-soft border border-clay/35 text-sm font-bold text-clay"
            >
              {error}
            </div>
          ) : null}

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-display font-bold text-sm text-espresso">
                اسم الوصفة *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: طاجن ورق عنب بالكوارع"
                className="w-full h-11 px-3.5 rounded-xl bg-cream-card border border-beige text-espresso focus:border-clay focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-display font-bold text-sm text-espresso">
                التصنيف الرئيسي
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setSubcategories([]);
                }}
                className="w-full h-11 px-3 rounded-xl bg-cream-card border border-beige text-espresso focus:border-clay focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-display font-bold text-sm text-espresso">
                الشارة (اختياري)
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-cream-card border border-beige text-espresso focus:border-clay focus:outline-none"
              >
                <option value="">بدون شارة</option>
                <option value="الأكثر مشاهدة">الأكثر مشاهدة</option>
                <option value="حلو النهاردة">حلو النهاردة</option>
              </select>
            </div>

            {availableSubs.length > 0 ? (
              <div className="sm:col-span-2 space-y-2">
                <span className="block font-display font-bold text-sm text-espresso">
                  الفلاتر الفرعية
                </span>
                <div className="flex flex-wrap gap-2">
                  {availableSubs.map((sub) => {
                    const active = subcategories.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSub(sub)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold transition-colors cursor-pointer ${
                          active
                            ? "bg-clay text-white"
                            : "bg-cream-card border border-beige text-espresso hover:border-clay"
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="sm:col-span-2 space-y-1.5">
              <label className="block font-display font-bold text-sm text-espresso">
                وصف قصير للطبق
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="وصف دافي وشهي يفتح النفس..."
                className="w-full p-3 rounded-xl bg-cream-card border border-beige text-espresso focus:border-clay focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex items-center gap-3">
              <input
                id="featured-toggle"
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-5 h-5 accent-clay rounded cursor-pointer"
              />
              <label
                htmlFor="featured-toggle"
                className="font-display font-bold text-sm text-espresso cursor-pointer"
              >
                اعرضي الوصفة في قسم «وصفات مختارة ليكي» بالصفحة الرئيسية
              </label>
            </div>
          </div>

          {/* Times & Servings */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-cream-card border border-beige rounded-2xl p-4">
            <div className="space-y-1">
              <label className="block text-xs font-display font-bold text-cocoa">
                التحضير (دقيقة)
              </label>
              <input
                type="number"
                min={0}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-cream border border-beige text-espresso"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-display font-bold text-cocoa">
                الطبخ (دقيقة)
              </label>
              <input
                type="number"
                min={0}
                value={cookMinutes}
                onChange={(e) => setCookMinutes(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-cream border border-beige text-espresso"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-display font-bold text-cocoa">
                عدد الأشخاص
              </label>
              <input
                type="number"
                min={1}
                value={servingsCount}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setServingsCount(n);
                  setServings(`${n} أشخاص`);
                }}
                className="w-full h-10 px-3 rounded-lg bg-cream border border-beige text-espresso"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-display font-bold text-cocoa">
                رابط مختصر (Slug)
              </label>
              <input
                type="text"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="تلقائي"
                className="w-full h-10 px-3 rounded-lg bg-cream border border-beige text-xs text-espresso"
              />
            </div>
          </div>

          {/* Dish Photo Upload */}
          <div className="bg-cream-card border border-beige rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display font-bold text-sm text-espresso">
                صورة الطبق
              </span>
              <label className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-saffron text-espresso font-display font-bold text-xs hover:brightness-95 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{uploading ? "جاري الرفع..." : "ارفعي صورة من جهازك"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-32 h-24 rounded-xl overflow-hidden border border-beige bg-cream-soft shrink-0">
                <Image
                  src={image || "/images/recipes/mahshi-moshakkal.jpg"}
                  alt={imageAlt || title || "معاينة صورة الطبق"}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 w-full space-y-2">
                <input
                  type="text"
                  dir="ltr"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/images/recipes/my-dish.jpg أو رابط صورة"
                  className="w-full h-10 px-3 rounded-xl bg-cream border border-beige text-xs text-espresso"
                />
                <input
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="وصف بديل للصورة (لإمكانية الوصول)"
                  className="w-full h-10 px-3 rounded-xl bg-cream border border-beige text-xs text-espresso"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Ingredients */}
          <div className="bg-cream-card border border-beige rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-base text-espresso">
                المقادير *
              </h3>
              <button
                type="button"
                onClick={() =>
                  setIngredients((prev) => [...prev, { item: "", amount: "" }])
                }
                className="inline-flex items-center gap-1 px-3 h-9 rounded-lg bg-clay-soft text-clay font-display font-bold text-xs hover:bg-clay hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>أضيفي مكوّن</span>
              </button>
            </div>
            <div className="space-y-2">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={ing.item}
                    onChange={(e) =>
                      setIngredients((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, item: e.target.value } : x
                        )
                      )
                    }
                    placeholder="المكوّن (مثال: أرز مصري مغسول)"
                    className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-cream border border-beige text-sm text-espresso"
                  />
                  <input
                    type="text"
                    value={ing.amount}
                    onChange={(e) =>
                      setIngredients((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, amount: e.target.value } : x
                        )
                      )
                    }
                    placeholder="الكمية (2 كوب)"
                    className="w-32 sm:w-40 h-10 px-3 rounded-xl bg-cream border border-beige text-sm text-espresso"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setIngredients((prev) =>
                        prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                      )
                    }
                    aria-label="احذفي المكوّن"
                    className="w-10 h-10 rounded-xl border border-beige flex items-center justify-center text-cocoa hover:text-clay hover:border-clay shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Steps */}
          <div className="bg-cream-card border border-beige rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-base text-espresso">
                الطريقة (خطوات مرقمة) *
              </h3>
              <button
                type="button"
                onClick={() => setSteps((prev) => [...prev, ""])}
                className="inline-flex items-center gap-1 px-3 h-9 rounded-lg bg-clay-soft text-clay font-display font-bold text-xs hover:bg-clay hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>أضيفي خطوة</span>
              </button>
            </div>
            <div className="space-y-2.5">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="w-8 h-8 rounded-lg bg-clay text-white font-display font-bold text-sm flex items-center justify-center shrink-0 mt-1">
                    {idx + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={step}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((s, i) => (i === idx ? e.target.value : s))
                      )
                    }
                    placeholder={`اكتبي الخطوة رقم ${idx + 1}...`}
                    className="flex-1 min-w-0 p-2.5 rounded-xl bg-cream border border-beige text-sm text-espresso"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSteps((prev) =>
                        prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                      )
                    }
                    aria-label="احذفي الخطوة"
                    className="w-9 h-9 mt-1 rounded-xl border border-beige flex items-center justify-center text-cocoa hover:text-clay hover:border-clay shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="pt-2 space-y-1">
              <label className="block text-xs font-display font-bold text-cocoa">
                تكة ست البيت (اختياري)
              </label>
              <input
                type="text"
                value={tip}
                onChange={(e) => setTip(e.target.value)}
                placeholder="مثال: تكة ست البيت: غطي الحلة كويس على نار هادية..."
                className="w-full h-10 px-3 rounded-xl bg-saffron-soft/45 border border-saffron/45 text-sm text-espresso"
              />
            </div>
          </div>

          {/* Video Link */}
          <div className="bg-cream-card border border-beige rounded-2xl p-4 space-y-3">
            <h3 className="font-display font-extrabold text-base text-espresso">
              فيديو الوصفة (رابط إنستجرام ريل أو يوتيوب)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="url"
                dir="ltr"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.instagram.com/reel/... أو youtube.com/watch?v=..."
                className="sm:col-span-2 h-10 px-3 rounded-xl bg-cream border border-beige text-xs text-espresso"
              />
              <input
                type="text"
                dir="ltr"
                value={videoDuration}
                onChange={(e) => setVideoDuration(e.target.value)}
                placeholder="01:30"
                className="h-10 px-3 rounded-xl bg-cream border border-beige text-xs text-espresso"
              />
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="عنوان الفيديو (اختياري)"
                className="sm:col-span-3 h-10 px-3 rounded-xl bg-cream border border-beige text-sm text-espresso"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-beige">
            <button
              type="button"
              onClick={onClose}
              className="px-5 h-11 rounded-xl border border-beige bg-cream-card font-display font-bold text-sm text-espresso hover:border-clay cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "جاري الحفظ..." : isEdit ? "حفظ التعديلات" : "نشر الوصفة"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  PlayCircle,
  Settings,
  ShieldCheck,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  LogOut,
  Star,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { Category, KitchenVideo, Recipe, SiteConfig } from "@/lib/data";
import { normalizeArabic } from "@/lib/data";
import { RecipeEditorModal } from "./RecipeEditorModal";
import {
  AdminSecurityTab,
  AdminSiteTab,
  AdminVideosTab,
} from "./AdminTabsSecondary";

type AdminTab = "recipes" | "videos" | "site" | "security";

interface AdminDashboardProps {
  initialRecipes: Recipe[];
  initialVideos: KitchenVideo[];
  categories: Category[];
  initialSite: SiteConfig;
  storageMode: "blob" | "local" | "readonly";
  usingDefaultPassword: boolean;
}

export function AdminDashboard({
  initialRecipes,
  initialVideos,
  categories,
  initialSite,
  storageMode,
  usingDefaultPassword: initialDefaultPw,
}: AdminDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("recipes");
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [videos, setVideos] = useState<KitchenVideo[]>(initialVideos);
  const [siteForm, setSiteForm] = useState<SiteConfig>(initialSite);
  const [usingDefaultPw, setUsingDefaultPw] = useState(initialDefaultPw);

  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null | undefined>(
    undefined
  );
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null
  );

  function showToast(kind: "ok" | "err", text: string) {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 4500);
  }

  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );

  const filteredRecipes = useMemo(() => {
    const q = normalizeArabic(search);
    return recipes.filter((r) => {
      if (filterCat !== "all" && r.category !== filterCat) return false;
      if (!q) return true;
      return normalizeArabic(`${r.title} ${r.description}`).includes(q);
    });
  }, [recipes, search, filterCat]);

  const featuredCount = recipes.filter((r) => r.featured).length;

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function handleDeleteRecipe(slug: string, title: string) {
    if (!window.confirm(`متأكدة إنك عايزة تحذفي وصفة «${title}»؟`)) return;
    const res = await fetch(`/api/admin/recipes/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      showToast("err", data.error || "تعذر حذف الوصفة");
      return;
    }
    setRecipes((prev) => prev.filter((r) => r.slug !== slug));
    showToast("ok", `تم حذف وصفة «${title}» بنجاح.`);
  }

  async function handleToggleFeatured(recipe: Recipe) {
    const updated = { ...recipe, featured: !recipe.featured };
    const res = await fetch("/api/admin/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...updated, originalSlug: recipe.slug }),
    });
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      showToast("err", d.error || "تعذر التحديث");
      return;
    }
    setRecipes((prev) =>
      prev.map((r) => (r.slug === recipe.slug ? updated : r))
    );
    showToast(
      "ok",
      updated.featured
        ? `تمت إضافة «${recipe.title}» لوصفات مختارة ليكي.`
        : `تمت إزالة «${recipe.title}» من المختارات.`
    );
  }

  function handleExportBackup() {
    const blob = new Blob(
      [JSON.stringify({ recipes, videos, site: siteForm }, null, 2)],
      { type: "application/json;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `matbakh-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Bar */}
      <div className="bg-cream-card border border-beige rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron text-espresso text-xs font-display font-bold">
              لوحة الأدمن
            </span>
            <span className="text-xs font-medium text-cocoa">
              {storageMode === "blob"
                ? "التخزين السحابي (Vercel Blob) نشط"
                : storageMode === "local"
                  ? "التخزين المحلي (data/*.json) نشط"
                  : "وضع القراءة فقط — اربطي Vercel Blob للحفظ السحابي"}
            </span>
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-espresso">
            إدارة {siteForm.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 h-11 rounded-xl border border-beige bg-cream font-display font-bold text-sm text-espresso hover:border-clay hover:text-clay transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>عرض الموقع</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 h-11 rounded-xl bg-clay-soft text-clay font-display font-bold text-sm hover:bg-clay hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {usingDefaultPw ? (
        <div className="bg-saffron-soft border border-saffron/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-espresso">
            <AlertTriangle className="w-5 h-5 text-clay shrink-0" />
            <span>
              إنتي لسه بتستخدمي كلمة المرور الافتراضية — يُفضّل تغيريها من تبويب
              «كلمة المرور والأمان».
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTab("security")}
            className="px-4 h-9 rounded-xl bg-clay text-white font-display font-bold text-xs cursor-pointer"
          >
            غيّريها دلوقتي
          </button>
        </div>
      ) : null}

      {toast ? (
        <div
          role="status"
          className={`p-4 rounded-2xl border font-display font-bold text-sm flex items-center gap-2.5 ${
            toast.kind === "ok"
              ? "bg-saffron-soft/75 border-saffron text-espresso"
              : "bg-clay-soft border-clay/40 text-clay"
          }`}
        >
          {toast.kind === "ok" ? (
            <CheckCircle2 className="w-5 h-5 text-clay shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-clay shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      ) : null}

      {/* Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-cream-card border border-beige rounded-2xl p-4">
          <p className="text-xs font-medium text-cocoa">إجمالي الوصفات</p>
          <p className="font-display font-black text-2xl sm:text-3xl text-espresso mt-1">
            {recipes.length}
          </p>
        </div>
        <div className="bg-cream-card border border-beige rounded-2xl p-4">
          <p className="text-xs font-medium text-cocoa">وصفات مختارة</p>
          <p className="font-display font-black text-2xl sm:text-3xl text-clay mt-1">
            {featuredCount}
          </p>
        </div>
        <div className="bg-cream-card border border-beige rounded-2xl p-4">
          <p className="text-xs font-medium text-cocoa">التصنيفات</p>
          <p className="font-display font-black text-2xl sm:text-3xl text-espresso mt-1">
            {categories.length}
          </p>
        </div>
        <div className="bg-cream-card border border-beige rounded-2xl p-4">
          <p className="text-xs font-medium text-cocoa">الفيديوهات</p>
          <p className="font-display font-black text-2xl sm:text-3xl text-espresso mt-1">
            {videos.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-beige pb-3">
        {(
          [
            { id: "recipes", label: `الوصفات (${recipes.length})`, icon: BookOpen },
            { id: "videos", label: `الفيديوهات (${videos.length})`, icon: PlayCircle },
            { id: "site", label: "إعدادات الموقع", icon: Settings },
            { id: "security", label: "كلمة المرور والأمان", icon: ShieldCheck },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl font-display font-bold text-sm transition-colors cursor-pointer ${
                active
                  ? "bg-clay text-white"
                  : "bg-cream-card border border-beige text-espresso hover:border-clay hover:text-clay"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "recipes" ? (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="flex flex-1 gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-clay absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحثي في الوصفات..."
                  className="w-full h-11 pr-10 pl-3 rounded-xl bg-cream-card border border-beige text-sm text-espresso focus:border-clay focus:outline-none"
                />
              </div>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                aria-label="تصفية بالتصنيف"
                className="h-11 px-3 rounded-xl bg-cream-card border border-beige text-sm text-espresso focus:border-clay focus:outline-none"
              >
                <option value="all">كل التصنيفات</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setEditingRecipe(null)}
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة وصفة جديدة</span>
            </button>
          </div>

          <div className="space-y-3">
            {filteredRecipes.map((rec) => (
              <div
                key={rec.slug}
                className="bg-cream-card border border-beige rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-cream-soft border border-beige shrink-0">
                    <Image
                      src={rec.image}
                      alt={rec.imageAlt}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="font-display font-extrabold text-base text-espresso truncate">
                        {rec.title}
                      </h2>
                      {rec.badge ? (
                        <span className="px-2 py-0.5 rounded-full bg-saffron-soft text-espresso text-[11px] font-display font-bold">
                          {rec.badge}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-cocoa">
                      {categoryNameMap.get(rec.category) ?? rec.category} •{" "}
                      {rec.totalTimeLabel} • {rec.ingredients.length} مكوّن
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(rec)}
                    className={`inline-flex items-center gap-1 px-3 h-10 rounded-xl text-xs font-display font-bold border transition-colors cursor-pointer ${
                      rec.featured
                        ? "bg-saffron text-espresso border-saffron"
                        : "bg-cream border-beige text-cocoa hover:border-clay"
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${rec.featured ? "fill-current" : ""}`}
                    />
                    <span>{rec.featured ? "مختارة" : "تثبيت"}</span>
                  </button>

                  <Link
                    href={`/recipes/${rec.slug}`}
                    target="_blank"
                    className="w-10 h-10 rounded-xl border border-beige bg-cream flex items-center justify-center text-cocoa hover:border-clay hover:text-clay"
                    aria-label={`عرض ${rec.title}`}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setEditingRecipe(rec)}
                    className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-clay-soft text-clay font-display font-bold text-xs hover:bg-clay hover:text-white transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteRecipe(rec.slug, rec.title)}
                    aria-label={`حذف ${rec.title}`}
                    className="w-10 h-10 rounded-xl border border-beige bg-cream flex items-center justify-center text-cocoa hover:border-clay hover:text-clay cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "videos" ? (
        <AdminVideosTab
          videos={videos}
          recipes={recipes}
          instagramUrl={siteForm.instagramUrl}
          onVideosChange={setVideos}
          showToast={showToast}
        />
      ) : null}

      {tab === "site" ? (
        <AdminSiteTab
          siteForm={siteForm}
          onSiteChange={setSiteForm}
          onExportBackup={handleExportBackup}
          showToast={showToast}
          onRefresh={() => router.refresh()}
        />
      ) : null}

      {tab === "security" ? (
        <AdminSecurityTab
          storageMode={storageMode}
          onPasswordChanged={() => setUsingDefaultPw(false)}
          showToast={showToast}
        />
      ) : null}

      {editingRecipe !== undefined ? (
        <RecipeEditorModal
          recipe={editingRecipe}
          categories={categories}
          onClose={() => setEditingRecipe(undefined)}
          onSaved={(saved, mode) => {
            setRecipes((prev) =>
              mode === "update"
                ? prev.map((r) =>
                    r.slug === (editingRecipe?.slug || saved.slug) ? saved : r
                  )
                : [saved, ...prev]
            );
            setEditingRecipe(undefined);
            showToast(
              "ok",
              mode === "update"
                ? `تم تحديث وصفة «${saved.title}» بنجاح!`
                : `تمت إضافة ونشر وصفة «${saved.title}» فورًا!`
            );
          }}
        />
      ) : null}
    </div>
  );
}
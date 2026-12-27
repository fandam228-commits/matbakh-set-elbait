"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Download, Upload, Save, ShieldCheck } from "lucide-react";
import type { KitchenVideo, Recipe, SiteConfig } from "@/lib/data";

interface AdminVideosTabProps {
  videos: KitchenVideo[];
  recipes: Recipe[];
  instagramUrl: string;
  onVideosChange: (next: KitchenVideo[]) => void;
  showToast: (kind: "ok" | "err", text: string) => void;
}

export function AdminVideosTab({
  videos,
  recipes,
  instagramUrl,
  onVideosChange,
  showToast,
}: AdminVideosTabProps) {
  const [title, setTitle] = useState("");
  const [recipeSlug, setRecipeSlug] = useState(
    recipes[0]?.slug ?? "mahshi-moshakkal"
  );
  const [url, setUrl] = useState(instagramUrl);
  const [duration, setDuration] = useState("01:20");
  const [summary, setSummary] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const linked = recipes.find((r) => r.slug === recipeSlug);
    const res = await fetch("/api/admin/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        recipeSlug,
        category: linked?.category ?? "egyptian-dishes",
        thumbnail: linked?.image ?? "/images/recipes/mahshi-moshakkal.jpg",
        thumbnailAlt: title,
        duration,
        embedUrl: url,
        instagramUrl: url.includes("instagram.com") ? url : instagramUrl,
        summary: summary || linked?.description || title,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      video?: KitchenVideo;
      error?: string;
    };
    setSaving(false);
    if (!res.ok || !data.video) {
      showToast("err", data.error || "فشل إضافة الفيديو");
      return;
    }
    onVideosChange([data.video, ...videos]);
    setTitle("");
    setSummary("");
    showToast("ok", "تمت إضافة الفيديو لقسم فيديوهات المطبخ!");
  }

  async function handleDelete(id: string, vidTitle: string) {
    if (!window.confirm(`تحذفي فيديو «${vidTitle}»؟`)) return;
    const res = await fetch(`/api/admin/videos/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      showToast("err", "تعذر حذف الفيديو");
      return;
    }
    onVideosChange(videos.filter((v) => v.id !== id));
    showToast("ok", "تم حذف الفيديو.");
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-cream-card border border-beige rounded-2xl p-5 space-y-4"
      >
        <h2 className="font-display font-extrabold text-lg text-espresso">
          إضافة فيديو جديد (ريل إنستجرام أو يوتيوب)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان الفيديو..."
            className="h-11 px-3.5 rounded-xl bg-cream border border-beige text-sm text-espresso"
          />
          <select
            value={recipeSlug}
            onChange={(e) => setRecipeSlug(e.target.value)}
            className="h-11 px-3 rounded-xl bg-cream border border-beige text-sm text-espresso"
          >
            {recipes.map((r) => (
              <option key={r.slug} value={r.slug}>
                مرتبط بوصفة: {r.title}
              </option>
            ))}
          </select>
          <input
            type="url"
            dir="ltr"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="رابط ريل إنستجرام أو يوتيوب"
            className="h-11 px-3.5 rounded-xl bg-cream border border-beige text-xs text-espresso"
          />
          <input
            type="text"
            dir="ltr"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="المدة مثال 01:20"
            className="h-11 px-3.5 rounded-xl bg-cream border border-beige text-xs text-espresso"
          />
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="وصف قصير للفيديو (اختياري)"
            className="sm:col-span-2 h-11 px-3.5 rounded-xl bg-cream border border-beige text-sm text-espresso"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "جاري الإضافة..." : "أضيفي الفيديو"}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {videos.map((v) => (
          <div
            key={v.id}
            className="bg-cream-card border border-beige rounded-2xl p-3.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-cream-soft shrink-0">
                <Image
                  src={v.thumbnail}
                  alt={v.thumbnailAlt}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-espresso truncate">
                  {v.title}
                </p>
                <p className="text-xs text-cocoa">{v.duration}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(v.id, v.title)}
              aria-label={`حذف ${v.title}`}
              className="w-10 h-10 rounded-xl border border-beige bg-cream flex items-center justify-center text-cocoa hover:border-clay hover:text-clay shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface AdminSiteTabProps {
  siteForm: SiteConfig;
  onSiteChange: (next: SiteConfig) => void;
  onExportBackup: () => void;
  showToast: (kind: "ok" | "err", text: string) => void;
  onRefresh: () => void;
}

export function AdminSiteTab({
  siteForm,
  onSiteChange,
  onExportBackup,
  showToast,
  onRefresh,
}: AdminSiteTabProps) {
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleHeroUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json().catch(() => ({}))) as {
      url?: string;
      error?: string;
    };
    setUploading(false);
    if (!res.ok || !data.url) {
      showToast("err", data.error || "فشل رفع صورة الغلاف");
      return;
    }
    onSiteChange({ ...siteForm, hero: { ...siteForm.hero, image: data.url } });
    showToast("ok", "اترفعت صورة الغلاف — اضغطي حفظ الإعدادات.");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(siteForm),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setSaving(false);
    if (!res.ok) {
      showToast("err", data.error || "تعذر حفظ الإعدادات");
      return;
    }
    showToast("ok", "تم حفظ إعدادات الموقع وتحديثه فورًا!");
    onRefresh();
  }

  return (
    <form
      onSubmit={handleSave}
      className="bg-cream-card border border-beige rounded-3xl p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-beige">
        <h2 className="font-display font-extrabold text-xl text-espresso">
          إعدادات هوية الموقع
        </h2>
        <button
          type="button"
          onClick={onExportBackup}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-xl border border-beige bg-cream font-display font-bold text-xs text-espresso hover:border-clay hover:text-clay cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>تحميل نسخة احتياطية JSON</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            اسم الموقع
          </label>
          <input
            type="text"
            value={siteForm.name}
            onChange={(e) => onSiteChange({ ...siteForm, name: e.target.value })}
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            السطر التعريفي تحت الاسم
          </label>
          <input
            type="text"
            value={siteForm.tagline}
            onChange={(e) =>
              onSiteChange({ ...siteForm, tagline: e.target.value })
            }
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            حساب الإنستجرام
          </label>
          <input
            type="text"
            dir="ltr"
            value={siteForm.instagramHandle}
            onChange={(e) =>
              onSiteChange({ ...siteForm, instagramHandle: e.target.value })
            }
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            رابط الإنستجرام
          </label>
          <input
            type="url"
            dir="ltr"
            value={siteForm.instagramUrl}
            onChange={(e) =>
              onSiteChange({ ...siteForm, instagramUrl: e.target.value })
            }
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-xs text-espresso"
          />
        </div>
        <div className="sm:col-span-2 space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            عنوان البطل الرئيسي
          </label>
          <input
            type="text"
            value={siteForm.hero.title}
            onChange={(e) =>
              onSiteChange({
                ...siteForm,
                hero: { ...siteForm.hero, title: e.target.value },
              })
            }
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <div className="sm:col-span-2 space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            وصف البطل الرئيسي
          </label>
          <textarea
            rows={2}
            value={siteForm.hero.subtitle}
            onChange={(e) =>
              onSiteChange({
                ...siteForm,
                hero: { ...siteForm.hero, subtitle: e.target.value },
              })
            }
            className="w-full p-3 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <div className="sm:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-display font-bold text-espresso">
              صورة الغلاف الرئيسية (الهيرو)
            </label>
            <label className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-saffron text-espresso font-display font-bold text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? "جاري الرفع..." : "بدّلي صورة الغلاف"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleHeroUpload}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            dir="ltr"
            value={siteForm.hero.image}
            onChange={(e) =>
              onSiteChange({
                ...siteForm,
                hero: { ...siteForm.hero, image: e.target.value },
              })
            }
            className="w-full h-10 px-3 rounded-xl bg-cream border border-beige text-xs text-espresso"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? "جاري الحفظ..." : "حفظ إعدادات الموقع"}</span>
      </button>
    </form>
  );
}

interface AdminSecurityTabProps {
  storageMode: "blob" | "local" | "readonly";
  onPasswordChanged: () => void;
  showToast: (kind: "ok" | "err", text: string) => void;
}

export function AdminSecurityTab({
  storageMode,
  onPasswordChanged,
  showToast,
}: AdminSecurityTabProps) {
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPw !== confirmPw) {
      showToast("err", "كلمة المرور الجديدة وتأكيدها مش متطابقين.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setSaving(false);
    if (!res.ok) {
      showToast("err", data.error || "فشل تغيير كلمة المرور");
      return;
    }
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    onPasswordChanged();
    showToast("ok", "تم تغيير كلمة مرور الأدمن بنجاح!");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form
        onSubmit={handleSubmit}
        className="bg-cream-card border border-beige rounded-3xl p-6 space-y-4"
      >
        <h2 className="font-display font-extrabold text-xl text-espresso">
          تغيير كلمة مرور الأدمن
        </h2>
        <div className="space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            كلمة المرور الحالية
          </label>
          <input
            type="password"
            required
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            كلمة المرور الجديدة (6 حروف أو أرقام على الأقل)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-display font-bold text-espresso">
            تأكيد كلمة المرور الجديدة
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={confirmPw}
            onChange={(e) => setConfirmPw(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-cream border border-beige text-espresso"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{saving ? "جاري التحديث..." : "تحديث كلمة المرور"}</span>
        </button>
      </form>

      <div className="bg-cream-soft border border-beige rounded-3xl p-6 space-y-3">
        <h2 className="font-display font-extrabold text-xl text-espresso">
          حالة الحفظ والنشر
        </h2>
        <p className="text-sm text-cocoa leading-relaxed">
          {storageMode === "blob"
            ? "ممتاز! الموقع مربوط بـ Vercel Blob، يعني أي وصفة أو صورة ترفعيها هنا بتتحفظ سحابيًا وبتظهر فورًا لكل الزوار."
            : storageMode === "local"
              ? "أنتِ شغالة محليًا: كل تعديل أو وصفة جديدة بتتحفظ مباشرة في ملفات data/*.json وصورك في public/images/recipes/."
              : "الموقع منشور على Vercel لكن لسه محتاج ربط Vercel Blob (من تبويب Storage في لوحة مشروعك على Vercel) عشان تقدري تحفظي التعديلات والصور مباشرة من الإنترنت."}
        </p>
        <p className="text-xs text-cocoa leading-relaxed">
          كما تقدري تعيين متغيرات البيئة{" "}
          <code dir="ltr" className="bg-cream-card px-1.5 py-0.5 rounded font-bold">
            ADMIN_PASSWORD
          </code>{" "}
          و{" "}
          <code dir="ltr" className="bg-cream-card px-1.5 py-0.5 rounded font-bold">
            SESSION_SECRET
          </code>{" "}
          في إعدادات Vercel لأقصى درجة أمان.
        </p>
      </div>
    </div>
  );
}
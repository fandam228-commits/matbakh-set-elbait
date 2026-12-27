"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "كلمة المرور غير صحيحة.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("حصل خطأ في الاتصال، جربي تاني.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-cream-card border-2 border-beige rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(59,36,22,0.25)] space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex">
            <BrandMark className="w-14 h-14" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display font-black text-2xl sm:text-3xl text-espresso">
              لوحة تحكم الأدمن
            </h1>
            <p className="text-sm text-cocoa">
              إدارة وصفات وفيديوهات وإعدادات «مطبخ ست البيت»
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="admin-password"
              className="block font-display font-bold text-sm text-espresso"
            >
              كلمة مرور الأدمن
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-clay absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                placeholder="اكتبي كلمة المرور هنا..."
                className="w-full h-12 pr-10 pl-12 rounded-xl bg-cream border-2 border-beige text-base text-espresso placeholder:text-cocoa/65 focus:border-clay focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-cocoa hover:text-clay cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="p-3 rounded-xl bg-clay-soft border border-clay/35 text-sm font-bold text-clay"
            >
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full h-12 rounded-xl bg-clay text-white font-display font-bold text-base hover:bg-clay-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? "جاري التحقق..." : "دخول للوحة التحكم"}
          </button>
        </form>

        <div className="pt-2 border-t border-beige/70 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-cocoa hover:text-clay transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>ارجعي للموقع</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
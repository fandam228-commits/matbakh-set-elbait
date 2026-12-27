import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { metric } from "@vercel/functions";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLiveSite, saveLiveSite } from "@/lib/store";
import type { SiteConfig } from "@/lib/data";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const site = await getLiveSite();
  return NextResponse.json({ site });
}

export async function PUT(request: NextRequest) {
  const startedAt = performance.now();
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }
    const current = await getLiveSite();
    const patch = (await request.json()) as Partial<SiteConfig>;
    const merged: SiteConfig = {
      ...current,
      ...patch,
      hero: {
        ...current.hero,
        ...(patch.hero || {}),
      },
      about: {
        ...current.about,
        ...(patch.about || {}),
      },
    };
    await saveLiveSite(merged);
    revalidatePath("/", "layout");
    metric("admin.site_saved", 1, { outcome: "success" });
    return NextResponse.json({ ok: true, site: merged });
  } catch (err) {
    metric("admin.site_saved", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "فشل حفظ إعدادات الموقع" },
      { status: 500 }
    );
  } finally {
    metric("admin.duration_ms", performance.now() - startedAt, { route: "site" });
  }
}
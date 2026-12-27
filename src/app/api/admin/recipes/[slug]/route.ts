import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { metric } from "@vercel/functions";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLiveRecipes, saveLiveRecipes } from "@/lib/store";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const startedAt = performance.now();
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }
    const { slug } = await context.params;
    const recipes = await getLiveRecipes();
    const filtered = recipes.filter((r) => r.slug !== slug);
    if (filtered.length === recipes.length) {
      return NextResponse.json({ error: "الوصفة غير موجودة" }, { status: 404 });
    }
    await saveLiveRecipes(filtered);
    revalidatePath("/", "layout");
    metric("admin.recipe_deleted", 1, { outcome: "success" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    metric("admin.recipe_deleted", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "فشل حذف الوصفة" },
      { status: 500 }
    );
  } finally {
    metric("admin.duration_ms", performance.now() - startedAt, { route: "recipe_delete" });
  }
}
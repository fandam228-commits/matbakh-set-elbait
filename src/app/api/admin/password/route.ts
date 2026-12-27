import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  isAdminAuthenticated,
  setAdminSessionCookie,
  updateAdminPassword,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }
    const body = (await request.json().catch(() => ({}))) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const current = (body.currentPassword || "").trim();
    const next = (body.newPassword || "").trim();

    if (next.length < 6) {
      return NextResponse.json(
        { error: "كلمة المرور الجديدة لازم تكون 6 حروف أو أرقام على الأقل." },
        { status: 400 }
      );
    }

    const valid = await verifyAdminPassword(current);
    if (!valid) {
      metric("admin.password_change", 1, { outcome: "wrong_current" });
      return NextResponse.json(
        { error: "كلمة المرور الحالية غير صحيحة." },
        { status: 400 }
      );
    }

    await updateAdminPassword(next);
    await setAdminSessionCookie();
    metric("admin.password_change", 1, { outcome: "success" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    metric("admin.password_change", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تغيير كلمة المرور" },
      { status: 500 }
    );
  } finally {
    metric("admin.duration_ms", performance.now() - startedAt, { route: "password" });
  }
}
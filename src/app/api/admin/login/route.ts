import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  recordFailedLogin,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";

  try {
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      metric("admin.login", 1, { outcome: "rate_limited" });
      return NextResponse.json(
        { error: "محاولات كتير غلط. استنّي 10 دقايق وجربي تاني." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      password?: string;
    };
    const password = typeof body.password === "string" ? body.password : "";

    const valid = await verifyAdminPassword(password);
    if (!valid) {
      recordFailedLogin(ip);
      metric("admin.login", 1, { outcome: "invalid_password" });
      return NextResponse.json(
        { error: "كلمة المرور غير صحيحة يا ست الكل، جربي تاني." },
        { status: 401 }
      );
    }

    clearFailedLogins(ip);
    await setAdminSessionCookie();
    metric("admin.login", 1, { outcome: "success" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    metric("admin.login", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "حصل خطأ في تسجيل الدخول" },
      { status: 500 }
    );
  } finally {
    metric("admin.duration_ms", performance.now() - startedAt, { route: "login" });
  }
}
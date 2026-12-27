import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { saveUploadedImage } from "@/lib/store";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "اختاري صورة الأول قبل الرفع." },
        { status: 400 }
      );
    }
    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "الصيغ المسموحة للصور هي JPG أو PNG أو WebP بس." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "حجم الصورة كبير شوية (الحد الأقصى 5 ميجابايت)." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const baseName = (file.name || `dish${ext}`).replace(/\.[^.]+$/, "") + ext;
    const url = await saveUploadedImage(buffer, baseName, file.type);
    metric("admin.upload", 1, { outcome: "success" });
    return NextResponse.json({ url });
  } catch (err) {
    metric("admin.upload", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "فشل رفع الصورة" },
      { status: 500 }
    );
  } finally {
    metric("admin.duration_ms", performance.now() - startedAt, { route: "upload" });
  }
}
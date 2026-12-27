import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { metric } from "@vercel/functions";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLiveVideos, saveLiveVideos } from "@/lib/store";
import type { KitchenVideo } from "@/lib/data";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const videos = await getLiveVideos();
  return NextResponse.json({ videos });
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }
    const body = (await request.json()) as Partial<KitchenVideo>;
    const title = (body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "اكتبي عنوان الفيديو." }, { status: 400 });
    }

    const videos = await getLiveVideos();
    const id = (body.id || "").trim() || `vid-${Date.now()}`;
    const embedUrl =
      (body.embedUrl || "").trim() ||
      "https://www.instagram.com/matbakh_set_elbait/";

    const cleanVideo: KitchenVideo = {
      id,
      title,
      recipeSlug: (body.recipeSlug || "").trim() || "mahshi-moshakkal",
      category: (body.category || "").trim() || "egyptian-dishes",
      thumbnail: (body.thumbnail || "").trim() || "/images/recipes/mahshi-moshakkal.jpg",
      thumbnailAlt: (body.thumbnailAlt || "").trim() || title,
      duration: (body.duration || "").trim() || "01:20",
      platform: embedUrl.includes("youtu") ? "youtube" : "instagram",
      embedUrl,
      instagramUrl:
        (body.instagramUrl || "").trim() ||
        "https://www.instagram.com/matbakh_set_elbait/",
      summary: (body.summary || "").trim() || `شوفي ${title} خطوة بخطوة.`,
    };

    const idx = videos.findIndex((v) => v.id === id);
    const nextList = [...videos];
    if (idx >= 0) nextList[idx] = cleanVideo;
    else nextList.unshift(cleanVideo);

    await saveLiveVideos(nextList);
    revalidatePath("/", "layout");
    metric("admin.video_saved", 1, { outcome: "success" });
    return NextResponse.json({ ok: true, video: cleanVideo });
  } catch (err) {
    metric("admin.video_saved", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "فشل حفظ الفيديو" },
      { status: 500 }
    );
  } finally {
    metric("admin.duration_ms", performance.now() - startedAt, { route: "videos" });
  }
}
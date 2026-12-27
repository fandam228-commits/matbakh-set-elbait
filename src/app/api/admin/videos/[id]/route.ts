import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLiveVideos, saveLiveVideos } from "@/lib/store";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const { id } = await context.params;
  const videos = await getLiveVideos();
  const filtered = videos.filter((v) => v.id !== id);
  await saveLiveVideos(filtered);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
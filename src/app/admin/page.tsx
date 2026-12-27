import type { Metadata } from "next";
import { isAdminAuthenticated, isUsingDefaultPassword } from "@/lib/admin-auth";
import {
  getLiveCategories,
  getLiveRecipes,
  getLiveSite,
  getLiveVideos,
  getStorageMode,
} from "@/lib/store";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة تحكم الأدمن",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return <AdminLogin />;
  }

  const [recipes, videos, categories, site, usingDefaultPassword] =
    await Promise.all([
      getLiveRecipes(),
      getLiveVideos(),
      getLiveCategories(),
      getLiveSite(),
      isUsingDefaultPassword(),
    ]);

  return (
    <AdminDashboard
      initialRecipes={recipes}
      initialVideos={videos}
      categories={categories}
      initialSite={site}
      storageMode={getStorageMode()}
      usingDefaultPassword={usingDefaultPassword}
    />
  );
}
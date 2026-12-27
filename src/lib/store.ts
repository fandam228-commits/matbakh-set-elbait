import fs from "fs/promises";
import path from "path";
import { put, list } from "@vercel/blob";
import type { Category, KitchenVideo, Recipe, SiteConfig } from "./data";
import bundledRecipes from "@data/recipes.json";
import bundledCategories from "@data/categories.json";
import bundledVideos from "@data/videos.json";
import bundledSite from "@data/site.json";

export interface StoredAuth {
  salt: string;
  hash: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const BLOB_PREFIX = "matbakh-store/";

export function getStorageMode(): "blob" | "local" | "readonly" {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.VERCEL) return "readonly";
  return "local";
}

async function readBlobJson<T>(filename: string): Promise<T | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const pathname = `${BLOB_PREFIX}${filename}`;
    const { blobs } = await list({ prefix: pathname, limit: 5 });
    const match = blobs.find((b) => b.pathname === pathname);
    if (!match) return null;
    const res = await fetch(match.url, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function writeBlobJson(filename: string, data: unknown): Promise<void> {
  const pathname = `${BLOB_PREFIX}${filename}`;
  await put(pathname, JSON.stringify(data, null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json; charset=utf-8",
  });
}

async function readLocalJson<T>(filename: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, filename), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeLocalJson(filename: string, data: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, filename),
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

async function readJsonWithFallback<T>(filename: string, fallback: T): Promise<T> {
  const mode = getStorageMode();
  if (mode === "blob") {
    const fromBlob = await readBlobJson<T>(filename);
    if (fromBlob !== null) return fromBlob;
  }
  const fromLocal = await readLocalJson<T>(filename);
  if (fromLocal !== null) return fromLocal;
  return fallback;
}

async function writeJsonStore(filename: string, data: unknown): Promise<void> {
  const mode = getStorageMode();
  if (mode === "blob") {
    await writeBlobJson(filename, data);
    return;
  }
  if (mode === "readonly") {
    throw new Error(
      "التخزين السحابي غير مفعّل بعد على Vercel. اربطي Vercel Blob من لوحة تحكم Vercel (Storage -> Blob) عشان تقدري تحفظي التعديلات مباشرة أونلاين."
    );
  }
  await writeLocalJson(filename, data);
}

export async function getLiveRecipes(): Promise<Recipe[]> {
  return readJsonWithFallback<Recipe[]>(
    "recipes.json",
    bundledRecipes as Recipe[]
  );
}

export async function saveLiveRecipes(recipes: Recipe[]): Promise<void> {
  await writeJsonStore("recipes.json", recipes);
}

export async function getLiveVideos(): Promise<KitchenVideo[]> {
  return readJsonWithFallback<KitchenVideo[]>(
    "videos.json",
    bundledVideos as KitchenVideo[]
  );
}

export async function saveLiveVideos(videos: KitchenVideo[]): Promise<void> {
  await writeJsonStore("videos.json", videos);
}

export async function getLiveCategories(): Promise<Category[]> {
  return readJsonWithFallback<Category[]>(
    "categories.json",
    bundledCategories as Category[]
  );
}

export async function getLiveSite(): Promise<SiteConfig> {
  return readJsonWithFallback<SiteConfig>(
    "site.json",
    bundledSite as SiteConfig
  );
}

export async function saveLiveSite(site: SiteConfig): Promise<void> {
  await writeJsonStore("site.json", site);
}

export async function getStoredAuth(): Promise<StoredAuth | null> {
  const mode = getStorageMode();
  if (mode === "blob") {
    const fromBlob = await readBlobJson<StoredAuth>("admin-auth.json");
    if (fromBlob) return fromBlob;
  }
  return readLocalJson<StoredAuth>("admin-auth.json");
}

export async function saveStoredAuth(auth: StoredAuth): Promise<void> {
  await writeJsonStore("admin-auth.json", auth);
}

export async function saveUploadedImage(
  buffer: Buffer,
  filename: string,
  contentType: string
): Promise<string> {
  const safeName = filename
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-");
  const stamped = `${Date.now()}-${safeName}`;
  const mode = getStorageMode();

  if (mode === "blob") {
    const blob = await put(`uploads/${stamped}`, buffer, {
      access: "public",
      contentType,
      addRandomSuffix: false,
    });
    return blob.url;
  }

  if (mode === "readonly") {
    throw new Error(
      "لرفع الصور مباشرة أونلاين، اربطي Vercel Blob من إعدادات المشروع على Vercel (Storage -> Blob)."
    );
  }

  const destDir = path.join(process.cwd(), "public", "images", "recipes");
  await fs.mkdir(destDir, { recursive: true });
  await fs.writeFile(path.join(destDir, stamped), buffer);
  return `/images/recipes/${stamped}`;
}
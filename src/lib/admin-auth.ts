import crypto from "crypto";
import { cookies } from "next/headers";
import { getStoredAuth, saveStoredAuth } from "./store";

export const ADMIN_COOKIE_NAME = "msb_admin_session";
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Matbakh@2026";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  return crypto
    .createHash("sha256")
    .update(`msb-session-key:${DEFAULT_ADMIN_PASSWORD}`)
    .digest("hex");
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function isUsingDefaultPassword(): Promise<boolean> {
  if (process.env.ADMIN_PASSWORD) return false;
  const stored = await getStoredAuth();
  return stored === null;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!password || typeof password !== "string") return false;
  const stored = await getStoredAuth();
  if (stored?.salt && stored?.hash) {
    const computed = hashPassword(password, stored.salt);
    return safeEqualString(computed, stored.hash);
  }
  return safeEqualString(password, DEFAULT_ADMIN_PASSWORD);
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPassword(newPassword, salt);
  await saveStoredAuth({
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  });
}

export function createSessionToken(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `admin:${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return false;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload.startsWith("admin:")) return false;

  const expiresAt = Number(payload.slice("admin:".length));
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return safeEqualString(sig, expected);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setAdminSessionCookie(): Promise<void> {
  const token = createSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

// Simple sliding-window login rate limiter per client IP
const loginAttempts = new Map<string, number[]>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

export function checkLoginRateLimit(ip: string): { allowed: boolean } {
  const now = Date.now();
  const recent = (loginAttempts.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    loginAttempts.set(ip, recent);
    return { allowed: false };
  }
  return { allowed: true };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const recent = (loginAttempts.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  loginAttempts.set(ip, recent);
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}
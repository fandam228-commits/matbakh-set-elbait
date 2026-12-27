import { NextResponse } from "next/server";
import { isAdminAuthenticated, isUsingDefaultPassword } from "@/lib/admin-auth";
import { getStorageMode } from "@/lib/store";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ authenticated: false });
  }
  const usingDefaultPassword = await isUsingDefaultPassword();
  return NextResponse.json({
    authenticated: true,
    storageMode: getStorageMode(),
    usingDefaultPassword,
  });
}
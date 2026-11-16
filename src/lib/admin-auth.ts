import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Firebase Hosting strips every cookie except `__session` before it reaches the backend.
export const ADMIN_COOKIE = "__session";

/** Cookie value derived from ADMIN_PASSWORD, so rotating the password logs everyone out. */
export function adminToken(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not set");
  return createHash("sha256").update(`vcyearbook-admin:${password}`).digest("hex");
}

export function passwordMatches(input: string): boolean {
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(process.env.ADMIN_PASSWORD ?? "").digest();
  return Boolean(process.env.ADMIN_PASSWORD) && timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!value) return false;
  const expected = adminToken();
  return value.length === expected.length && timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

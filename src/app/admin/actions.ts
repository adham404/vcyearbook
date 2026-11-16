"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, adminToken, isAdmin, passwordMatches } from "@/lib/admin-auth";
import { approveSubmission, rejectSubmission } from "@/lib/submissions";

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  if (!passwordMatches(String(formData.get("password") ?? ""))) return "Incorrect password.";
  (await cookies()).set(ADMIN_COOKIE, adminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  revalidatePath("/admin");
  return null;
}

export async function logout(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  revalidatePath("/admin");
}

async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Not authorised");
}

export async function approve(formData: FormData): Promise<void> {
  await requireAdmin();
  await approveSubmission(String(formData.get("id")));
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function reject(formData: FormData): Promise<void> {
  await requireAdmin();
  await rejectSubmission(String(formData.get("id")));
  revalidatePath("/admin");
  revalidatePath("/");
}

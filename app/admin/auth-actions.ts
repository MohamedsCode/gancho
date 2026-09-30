"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export type AuthState = { error?: string };

const loginSchema = z.object({ username: z.string().trim().min(1).max(100), password: z.string().min(1).max(200), returnTo: z.string().optional() });

export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your username and password." };

  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || requestHeaders.get("x-real-ip") || "local";
  const key = `${ip}:${parsed.data.username.toLowerCase()}`;
  const windowStart = new Date(Date.now() - 15 * 60 * 1000);
  const failures = await db.loginAttempt.count({ where: { key, success: false, createdAt: { gte: windowStart } } });
  if (failures >= 5) return { error: "Too many sign-in attempts. Try again in 15 minutes." };

  const user = await db.adminUser.findUnique({ where: { username: parsed.data.username } });
  const valid = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!valid || !user) {
    await db.loginAttempt.create({ data: { key, success: false } });
    return { error: "The username or password is incorrect." };
  }

  await Promise.all([
    db.loginAttempt.deleteMany({ where: { key } }),
    db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
  ]);
  await createSession(user.id);
  const destination = parsed.data.returnTo?.startsWith("/admin") && !parsed.data.returnTo.startsWith("//") ? parsed.data.returnTo : "/admin";
  redirect(destination);
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePasswordAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const user = await requireAdmin();
  const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(10).max(200), confirmPassword: z.string().min(1) }).refine((value) => value.newPassword === value.confirmPassword, { message: "New passwords do not match.", path: ["confirmPassword"] });
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the password fields." };
  if (!(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) return { error: "The current password is incorrect." };
  await db.adminUser.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, 12) } });
  await db.session.deleteMany({ where: { userId: user.id } });
  await destroySession();
  redirect("/admin/login?password=changed");
}

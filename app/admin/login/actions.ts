"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authClient, db } from "@/lib/db";
import { configured } from "@/lib/config";
import { rateKey, rateLimit } from "@/lib/security";
import { z } from "zod";
export async function login(form: FormData) {
  let ok = false;
  try {
    if (!configured) throw new Error("Unavailable");
    const input = z
      .object({
        email: z.email().max(254),
        password: z.string().min(8).max(256),
      })
      .parse(Object.fromEntries(form));
    const req = new Request("https://local.invalid", {
      headers: await headers(),
    });
    if (!(await rateLimit(rateKey(req, "admin-login"), 5, 900)))
      throw new Error("Limited");
    const client = await authClient();
    const { data, error } = await client.auth.signInWithPassword(input);
    if (error || !data.user) throw new Error("Unauthorized");
    const { data: profile } = await db()
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();
    ok = profile?.role === "admin";
    if (!ok) await client.auth.signOut();
  } catch {}
  redirect(ok ? "/admin" : "/admin/login?error=1");
}
export async function logout() {
  const client = await authClient();
  await client.auth.signOut();
  redirect("/admin/login");
}

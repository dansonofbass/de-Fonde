"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { db, requireAdmin } from "@/lib/db";
import { tables, parseRecord, type ContentTable } from "@/lib/content";
export async function saveRecord(form: FormData) {
  const user = await requireAdmin();
  const table = z.enum(tables).parse(form.get("table"));
  let message = "saved";
  try {
    const raw = form.get("data");
    if (typeof raw !== "string" || raw.length > 20000)
      throw new Error("Invalid content");
    const input = {
      id: form.get("id") || undefined,
      slug: form.get("slug"),
      title: form.get("title"),
      description: form.get("description"),
      status: form.get("status"),
      data: JSON.parse(raw),
    };
    const record = parseRecord(table, input);
    const { error } = await db().rpc("admin_save_record", {
      actor_id: user.id,
      table_name: table,
      record_data: record,
    });
    if (error) throw error;
    revalidateTag("content", "max");
    revalidatePath("/", "layout");
  } catch {
    message = "invalid";
  }
  redirect(`/admin?tab=${table}&message=${message}`);
}
export async function deleteRecord(form: FormData) {
  const user = await requireAdmin();
  const table = z.enum(tables).parse(form.get("table"));
  const id = z.uuid().parse(form.get("id"));
  if (form.get("confirm") !== "DELETE")
    redirect(`/admin?tab=${table}&message=confirm`);
  const { error } = await db().rpc("admin_delete_record", {
    actor_id: user.id,
    table_name: table,
    record_id: id,
  });
  if (error) throw new Error("Unable to delete record");
  revalidateTag("content", "max");
  revalidatePath("/", "layout");
  redirect(`/admin?tab=${table}&message=deleted`);
}
export async function suppressSubscriber(form: FormData) {
  const user = await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  if (form.get("confirm") !== "SUPPRESS")
    redirect("/admin?tab=subscribers&message=confirm");
  const { error } = await db().rpc("admin_suppress_subscriber", {
    actor_id: user.id,
    subscriber: id,
  });
  if (error) throw new Error("Unable to suppress subscriber");
  revalidatePath("/admin");
  redirect("/admin?tab=subscribers&message=suppressed");
}
export async function exportSubscribers() {
  const user = await requireAdmin();
  const data: {
    email: string;
    status: string;
    created_at: string;
    verified_at: string | null;
  }[] = [];
  for (let offset = 0; ; offset += 1000) {
    const result = await db()
      .from("subscribers")
      .select("email,status,created_at,verified_at")
      .order("id")
      .range(offset, offset + 999);
    if (result.error) throw result.error;
    data.push(...result.data);
    if (result.data.length < 1000) break;
  }
  const { error: auditError } = await db()
    .from("audit_logs")
    .insert({
      actor: user.id,
      action: "export",
      resource: "subscribers",
      resource_id: String(data.length),
    });
  if (auditError) throw auditError;
  return data;
}
// Exported types are erased; no unguarded server actions.
export type AdminTable = ContentTable;

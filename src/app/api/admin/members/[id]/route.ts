import { NextResponse } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { requireSuperAdminApi } from "@/lib/portal/api-auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const updates: Database["public"]["Tables"]["restaurant_members"]["Update"] =
    {};
  if (typeof body.is_active === "boolean") {
    updates.is_active = body.is_active;
  }
  if ("member_name" in body) {
    updates.member_name =
      typeof body.member_name === "string"
        ? body.member_name.trim() || null
        : null;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid member updates supplied." },
      { status: 400 }
    );
  }

  const { data: member, error } = await auth.supabase
    .from("restaurant_members")
    .update(updates)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!member) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  return NextResponse.json({ member });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { error } = await auth.supabase
    .from("restaurant_members")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}

import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";
import { requireSuperAdminApi } from "@/lib/portal/api-auth";
import { ASSET_BUCKET_NAME } from "@/lib/portal/constants";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { data: restaurant, error } = await auth.supabase
    .from("restaurants")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !restaurant) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  const [{ data: members }, { data: assets }] = await Promise.all([
    auth.supabase
      .from("restaurant_members")
      .select("*")
      .eq("restaurant_id", id)
      .order("created_at", { ascending: true }),
    auth.supabase
      .from("restaurant_assets")
      .select("*")
      .eq("restaurant_id", id)
      .order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    restaurant,
    members: members ?? [],
    assets: assets ?? [],
  });
}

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

  const updates: Database["public"]["Tables"]["restaurants"]["Update"] = {};
  if (typeof body.name === "string") {
    const trimmed = body.name.trim();
    if (trimmed.length < 2) {
      return NextResponse.json(
        { error: "Restaurant name must be at least 2 characters." },
        { status: 400 }
      );
    }
    updates.name = trimmed;
  }
  if (typeof body.restaurant_code === "string") {
    const trimmed = body.restaurant_code.trim().toUpperCase();
    if (trimmed.length < 2) {
      return NextResponse.json(
        { error: "Restaurant ID must be at least 2 characters." },
        { status: 400 }
      );
    }
    updates.restaurant_code = trimmed;
  }
  if (typeof body.owner_name === "string") {
    const trimmed = body.owner_name.trim();
    if (trimmed.length < 2) {
      return NextResponse.json(
        { error: "Owner name must be at least 2 characters." },
        { status: 400 }
      );
    }
    updates.owner_name = trimmed;
  }
  if ("contact_number" in body) {
    updates.contact_number =
      typeof body.contact_number === "string"
        ? body.contact_number.trim() || null
        : null;
  }
  if ("location" in body) {
    updates.location =
      typeof body.location === "string" ? body.location.trim() || null : null;
  }
  if ("notes" in body) {
    updates.notes =
      typeof body.notes === "string" ? body.notes.trim() || null : null;
  }
  if (body.status === "active" || body.status === "inactive") {
    updates.status = body.status;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields provided for update." },
      { status: 400 }
    );
  }

  const { data: restaurant, error } = await auth.supabase
    .from("restaurants")
    .update(updates)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    const isConflict = error.code === "23505";
    return NextResponse.json(
      {
        error: isConflict
          ? "That Restaurant ID is already in use."
          : error.message,
      },
      { status: isConflict ? 409 : 400 }
    );
  }

  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  return NextResponse.json({ restaurant });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  // Clean up private storage files belonging to this restaurant before deleting row.
  const { data: fileAssets } = await auth.supabase
    .from("restaurant_assets")
    .select("storage_path")
    .eq("restaurant_id", id)
    .eq("source_type", "storage_file");

  const paths = (fileAssets ?? [])
    .map((item) => item.storage_path)
    .filter((p): p is string => Boolean(p));

  if (paths.length > 0) {
    const admin = createAdminClient();
    await admin.storage.from(ASSET_BUCKET_NAME).remove(paths);
  }

  const { error } = await auth.supabase.from("restaurants").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}

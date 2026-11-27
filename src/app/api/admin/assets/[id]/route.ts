import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";
import { requireSuperAdminApi } from "@/lib/portal/api-auth";
import {
  ASSET_BUCKET_NAME,
  isValidAssetCategory,
  isValidHttpUrl,
} from "@/lib/portal/constants";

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

  const { data: existing } = await auth.supabase
    .from("restaurant_assets")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  const updates: Database["public"]["Tables"]["restaurant_assets"]["Update"] =
    {};
  if (typeof body.name === "string") {
    const trimmed = body.name.trim();
    if (!trimmed) {
      return NextResponse.json(
        { error: "Asset name cannot be empty." },
        { status: 400 }
      );
    }
    updates.name = trimmed;
  }
  if (typeof body.category === "string") {
    if (!isValidAssetCategory(body.category)) {
      return NextResponse.json({ error: "Invalid category." }, { status: 400 });
    }
    updates.category = body.category;
  }
  if ("asset_subtype" in body) {
    updates.asset_subtype =
      typeof body.asset_subtype === "string"
        ? body.asset_subtype.trim() || null
        : null;
  }
  if ("description" in body) {
    updates.description =
      typeof body.description === "string"
        ? body.description.trim() || null
        : null;
  }
  if ("external_url" in body && existing.source_type === "external_url") {
    const nextUrl =
      typeof body.external_url === "string" ? body.external_url.trim() : "";
    if (!isValidHttpUrl(nextUrl)) {
      return NextResponse.json(
        { error: "Provide a valid http:// or https:// URL." },
        { status: 400 }
      );
    }
    updates.external_url = nextUrl;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid asset fields supplied." },
      { status: 400 }
    );
  }

  const { data: asset, error } = await auth.supabase
    .from("restaurant_assets")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ asset });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { data: existing } = await auth.supabase
    .from("restaurant_assets")
    .select("id, source_type, storage_bucket, storage_path")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  if (existing.source_type === "storage_file" && existing.storage_path) {
    const admin = createAdminClient();
    await admin.storage
      .from(existing.storage_bucket || ASSET_BUCKET_NAME)
      .remove([existing.storage_path]);
  }

  const { error } = await auth.supabase
    .from("restaurant_assets")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}

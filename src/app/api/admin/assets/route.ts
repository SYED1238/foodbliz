import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/portal/api-auth";
import {
  ASSET_BUCKET_NAME,
  isValidAssetCategory,
  isValidHttpUrl,
} from "@/lib/portal/constants";

export async function POST(request: Request) {
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const restaurantId =
    typeof body.restaurant_id === "string" ? body.restaurant_id.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const assetSubtype =
    typeof body.asset_subtype === "string"
      ? body.asset_subtype.trim() || null
      : null;
  const description =
    typeof body.description === "string"
      ? body.description.trim() || null
      : null;
  const sourceType =
    body.source_type === "storage_file" ? "storage_file" : "external_url";

  if (!restaurantId || !name || !isValidAssetCategory(category)) {
    return NextResponse.json(
      { error: "restaurant_id, asset name, and valid category are required." },
      { status: 400 }
    );
  }

  if (sourceType === "external_url") {
    const externalUrl =
      typeof body.external_url === "string" ? body.external_url.trim() : "";
    if (!isValidHttpUrl(externalUrl)) {
      return NextResponse.json(
        { error: "Provide a valid http:// or https:// URL." },
        { status: 400 }
      );
    }

    const { data: asset, error } = await auth.supabase
      .from("restaurant_assets")
      .insert({
        restaurant_id: restaurantId,
        name,
        category,
        asset_subtype: assetSubtype,
        description,
        source_type: "external_url",
        external_url: externalUrl,
        uploaded_by: auth.user.id,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ asset }, { status: 201 });
  }

  // storage_file path
  const storagePath =
    typeof body.storage_path === "string" ? body.storage_path.trim() : "";
  const fileName =
    typeof body.file_name === "string" ? body.file_name.trim() || null : null;
  const mimeType =
    typeof body.mime_type === "string" ? body.mime_type.trim() || null : null;
  const fileSizeBytes =
    typeof body.file_size_bytes === "number" && body.file_size_bytes >= 0
      ? Math.floor(body.file_size_bytes)
      : null;

  if (!storagePath || !storagePath.startsWith(`${restaurantId}/`)) {
    return NextResponse.json(
      { error: "Invalid storage_path for target restaurant." },
      { status: 400 }
    );
  }

  const { data: asset, error } = await auth.supabase
    .from("restaurant_assets")
    .insert({
      restaurant_id: restaurantId,
      name,
      category,
      asset_subtype: assetSubtype,
      description,
      source_type: "storage_file",
      storage_bucket: ASSET_BUCKET_NAME,
      storage_path: storagePath,
      file_name: fileName,
      mime_type: mimeType,
      file_size_bytes: fileSizeBytes,
      uploaded_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ asset }, { status: 201 });
}

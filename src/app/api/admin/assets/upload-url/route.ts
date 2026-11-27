import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdminApi } from "@/lib/portal/api-auth";
import {
  ASSET_BUCKET_NAME,
  isValidAssetCategory,
  sanitizeStorageFileName,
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
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const fileName =
    typeof body.file_name === "string" ? body.file_name.trim() : "";

  if (!restaurantId || !isValidAssetCategory(category) || !fileName) {
    return NextResponse.json(
      { error: "restaurant_id, valid category, and file_name are required." },
      { status: 400 }
    );
  }

  const { data: restaurant } = await auth.supabase
    .from("restaurants")
    .select("id")
    .eq("id", restaurantId)
    .maybeSingle();

  if (!restaurant) {
    return NextResponse.json(
      { error: "Target restaurant not found." },
      { status: 404 }
    );
  }

  const safeName = sanitizeStorageFileName(fileName);
  const path = `${restaurant.id}/${category}/${randomUUID()}-${safeName}`;

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from(ASSET_BUCKET_NAME)
    .createSignedUploadUrl(path);

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Could not prepare upload URL." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    bucket: ASSET_BUCKET_NAME,
    path: data.path,
    token: data.token,
    signedUrl: data.signedUrl,
    sanitizedFileName: safeName,
  });
}

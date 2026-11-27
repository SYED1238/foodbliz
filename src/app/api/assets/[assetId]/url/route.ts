import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ASSET_BUCKET_NAME } from "@/lib/portal/constants";
import { getPortalSessionContext } from "@/lib/portal/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ assetId: string }> }
) {
  const { assetId } = await context.params;
  const session = await getPortalSessionContext();

  if (session.status === "unauthenticated") {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  if (session.status === "denied") {
    return NextResponse.json(
      { error: "Access denied for this Google account." },
      { status: 403 }
    );
  }

  const url = new URL(request.url);
  const mode = url.searchParams.get("mode") === "download" ? "download" : "preview";
  const shouldRedirect = url.searchParams.get("redirect") === "1";

  // Query via the caller's RLS-enforced Supabase JWT client so PostgreSQL
  // guarantees the caller is super_admin or an active member of this restaurant.
  const supabase = await createClient();
  const { data: asset, error } = await supabase
    .from("restaurant_assets")
    .select(
      "id, restaurant_id, name, source_type, external_url, storage_bucket, storage_path, file_name, mime_type"
    )
    .eq("id", assetId)
    .maybeSingle();

  if (error || !asset) {
    return NextResponse.json(
      { error: "Asset not found or unauthorized." },
      { status: 404 }
    );
  }

  if (asset.source_type === "external_url") {
    if (!asset.external_url) {
      return NextResponse.json(
        { error: "External link missing on asset." },
        { status: 400 }
      );
    }
    if (shouldRedirect) {
      return NextResponse.redirect(asset.external_url);
    }
    return NextResponse.json(
      {
        sourceType: "external_url",
        url: asset.external_url,
        name: asset.name,
        mimeType: asset.mime_type,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  // Defense-in-depth: validate storage path matches asset's restaurant_id prefix
  if (
    !asset.storage_path ||
    !asset.storage_path.startsWith(`${asset.restaurant_id}/`)
  ) {
    return NextResponse.json(
      { error: "Invalid asset storage reference." },
      { status: 403 }
    );
  }

  const admin = createAdminClient();
  const { data: signedData, error: signError } = await admin.storage
    .from(asset.storage_bucket || ASSET_BUCKET_NAME)
    .createSignedUrl(
      asset.storage_path,
      180,
      mode === "download"
        ? { download: asset.file_name || asset.name }
        : undefined
    );

  if (signError || !signedData?.signedUrl) {
    return NextResponse.json(
      { error: signError?.message || "Failed to generate signed asset URL." },
      { status: 500 }
    );
  }

  if (shouldRedirect) {
    return NextResponse.redirect(signedData.signedUrl, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  return NextResponse.json(
    {
      sourceType: "storage_file",
      url: signedData.signedUrl,
      name: asset.name,
      fileName: asset.file_name,
      mimeType: asset.mime_type,
      expiresInSeconds: 180,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

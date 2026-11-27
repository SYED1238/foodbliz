import React from "react";
import { createClient } from "@/lib/supabase/server";
import { GlobalAssetsClient } from "@/components/admin/GlobalAssetsClient";

export default async function AdminAssetsPage() {
  const supabase = await createClient();

  const [{ data: assets }, { data: restaurants }] = await Promise.all([
    supabase
      .from("restaurant_assets")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("restaurants")
      .select("id, name, restaurant_code")
      .order("name", { ascending: true }),
  ]);

  return (
    <GlobalAssetsClient
      initialAssets={assets ?? []}
      restaurants={restaurants ?? []}
    />
  );
}

import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RestaurantDetailClient } from "@/components/admin/RestaurantDetailClient";

export default async function AdminRestaurantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!restaurant) {
    notFound();
  }

  const [{ data: members }, { data: assets }] = await Promise.all([
    supabase
      .from("restaurant_members")
      .select("*")
      .eq("restaurant_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("restaurant_assets")
      .select("*")
      .eq("restaurant_id", id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <RestaurantDetailClient
      initialRestaurant={restaurant}
      initialMembers={members ?? []}
      initialAssets={assets ?? []}
    />
  );
}

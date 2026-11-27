import React from "react";
import { createClient } from "@/lib/supabase/server";
import {
  RestaurantsTableClient,
  type RestaurantTableItem,
} from "@/components/admin/RestaurantsTableClient";

export default async function AdminRestaurantsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("restaurants")
    .select(
      `
      *,
      restaurant_members ( id, authorized_email, is_active ),
      restaurant_assets ( id )
    `
    )
    .order("created_at", { ascending: false });

  return (
    <RestaurantsTableClient
      initialRestaurants={(data ?? []) as unknown as RestaurantTableItem[]}
    />
  );
}

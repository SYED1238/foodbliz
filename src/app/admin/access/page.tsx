import React from "react";
import { createClient } from "@/lib/supabase/server";
import { AccessManagementClient } from "@/components/admin/AccessManagementClient";

export default async function AdminAccessPage() {
  const supabase = await createClient();

  const [{ data: members }, { data: restaurants }] = await Promise.all([
    supabase
      .from("restaurant_members")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("restaurants")
      .select("id, name, restaurant_code, status")
      .order("name", { ascending: true }),
  ]);

  return (
    <AccessManagementClient
      initialMembers={members ?? []}
      restaurants={restaurants ?? []}
    />
  );
}

import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getPortalSessionContext } from "@/lib/portal/auth";
import { ClientPortalView } from "@/components/portal/ClientPortalView";

export const metadata: Metadata = {
  title: "Client Asset Portal — FoodBliz",
  description:
    "Private FoodBliz restaurant client portal for authorized asset access and downloads.",
};

async function ClientPortalContent() {
  await connection();
  const session = await getPortalSessionContext();

  if (session.status === "unauthenticated") {
    redirect("/?login=1");
  }

  if (session.status === "denied") {
    redirect("/access-denied");
  }

  if (session.status === "super_admin") {
    redirect("/admin");
  }

  // Fetch asset metadata strictly via caller's RLS-enforced JWT session
  const supabase = await createClient();
  const { data: assets } = await supabase
    .from("restaurant_assets")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <ClientPortalView
      profile={session.profile}
      restaurants={session.restaurants}
      assets={assets ?? []}
    />
  );
}

export default function ClientPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F0E7] text-[14px] text-[#5C544D]">
          Loading your FoodBliz asset library...
        </div>
      }
    >
      <ClientPortalContent />
    </Suspense>
  );
}

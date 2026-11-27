import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getPortalSessionContext } from "@/lib/portal/auth";
import { AdminShell } from "@/components/admin/AdminShell";

async function AdminAuthGate({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getPortalSessionContext();

  if (session.status === "unauthenticated") {
    redirect("/?login=1");
  }

  if (session.status !== "super_admin") {
    redirect("/access-denied");
  }

  return <AdminShell profile={session.profile}>{children}</AdminShell>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F0E7] text-[14px] text-[#5C544D]">
          Loading FoodBliz Super Admin...
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}

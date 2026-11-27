import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { AccountSignOutButton } from "@/components/AccountSignOutButton";
import { getPortalSessionContext } from "@/lib/portal/auth";

export const metadata: Metadata = {
  title: "Account — FoodBliz",
  description: "Your signed-in FoodBliz Google account session.",
};

async function AuthenticatedAccountCard() {
  await connection();
  const session = await getPortalSessionContext();

  if (session.status === "unauthenticated") {
    redirect("/?login=1");
  }
  if (session.status === "denied") {
    redirect("/access-denied");
  }

  const user = session.user;
  const fullName =
    session.profile.full_name ??
    (user.user_metadata?.name as string | undefined) ??
    "FoodBliz Member";
  const avatarUrl = session.profile.avatar_url ?? undefined;
  const destinationHref = session.status === "super_admin" ? "/admin" : "/portal";
  const destinationLabel =
    session.status === "super_admin"
      ? "Open Super Admin Dashboard"
      : "Open Restaurant Client Portal";

  return (
    <div className="rounded-[32px] border border-[#DFD5C5] bg-[#FAF7F1] p-7 shadow-[0_24px_48px_-24px_rgba(25,24,23,0.12)] sm:p-10">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#EDE5D8] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E66B50]">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {session.status === "super_admin"
            ? "FoodBliz Super Admin"
            : "Authorized Restaurant Client"}
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={fullName}
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-full border border-[#DFD5C5] object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#191817] font-display text-[22px] font-extrabold text-[#FAF7F1]">
              {fullName.slice(0, 1).toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="font-display text-[26px] font-extrabold tracking-[-0.025em] text-[#191817] sm:text-[32px]">
              {fullName}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-[14px] text-[#5C544D]">
              <Mail className="h-3.5 w-3.5 text-[#E66B50]" aria-hidden="true" />
              <span>{session.profile.email}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={destinationHref}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E66B50] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D]"
          >
            <span>{destinationLabel}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <AccountSignOutButton />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#82786F]">
            Access Scope
          </p>
          <p className="mt-1.5 flex items-center gap-2 font-display text-[15px] font-bold text-[#191817]">
            <CheckCircle2 className="h-4 w-4 text-[#E66B50]" aria-hidden="true" />
            <span>
              {session.status === "super_admin"
                ? "Full Platform Management"
                : session.restaurants.map((r) => r.name).join(", ")}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#82786F]">
            Authentication
          </p>
          <p className="mt-1.5 font-display text-[15px] font-bold text-[#191817]">
            Google OAuth via Supabase
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#24211E]">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 pt-8 pb-6 sm:px-8">
        <Link href="/" aria-label="Return to FoodBliz homepage">
          <BrandMark />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#DFD5C5] bg-[#FAF7F1] px-4 py-2 text-[13px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-12">
        <Suspense
          fallback={
            <div className="rounded-[32px] border border-[#DFD5C5] bg-[#FAF7F1] p-10 text-[14px] text-[#5C544D]">
              Verifying your FoodBliz session...
            </div>
          }
        >
          <AuthenticatedAccountCard />
        </Suspense>
      </main>
    </div>
  );
}

import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { AccountSignOutButton } from "@/components/AccountSignOutButton";
import { SwitchGoogleAccountButton } from "@/components/SwitchGoogleAccountButton";
import { getPortalSessionContext } from "@/lib/portal/auth";

export const metadata: Metadata = {
  title: "Access Denied — FoodBliz Portal",
  description: "Your Google account is not authorized for FoodBliz portal access.",
};

async function AccessDeniedContent() {
  await connection();
  const session = await getPortalSessionContext();

  if (session.status === "unauthenticated") {
    redirect("/?login=1");
  }
  if (session.status === "super_admin") {
    redirect("/admin");
  }
  if (session.status === "client") {
    redirect("/portal");
  }

  const reasonText =
    session.reason === "account_inactive"
      ? "Your FoodBliz account access has been deactivated by an administrator."
      : session.reason === "google_required"
        ? "Google Sign-In with a verified Google email is mandatory to enter FoodBliz portals."
        : "This Google account is not authorized or linked to an active restaurant in FoodBliz.";

  return (
    <div className="rounded-[32px] border border-[#DFD5C5] bg-[#FAF7F1] p-7 shadow-[0_24px_48px_-24px_rgba(25,24,23,0.14)] sm:p-11">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E66B50]/15 text-[#E66B50]">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>

      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50]">
        ACCESS RESTRICTED
      </p>
      <h1 className="mt-2 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817] sm:text-[36px]">
        Portal Access Not Authorized
      </h1>

      <p className="mt-3 text-[15px] leading-relaxed text-[#5C544D]">
        {reasonText}
      </p>

      {session.email && (
        <div className="mt-5 rounded-2xl border border-[#DFD5C5] bg-[#EDE5D8]/70 px-4 py-3 text-[13.5px] text-[#24211E]">
          Signed in as <strong className="text-[#191817]">{session.email}</strong>
        </div>
      )}

      <p className="mt-4 text-[13.5px] leading-relaxed text-[#5C544D]">
        Ask the FoodBliz administrator to authorize your Google email address for
        your restaurant, or sign in with a different authorized Google account.
      </p>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SwitchGoogleAccountButton />
        <AccountSignOutButton />
      </div>
    </div>
  );
}

export default function AccessDeniedPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#24211E]">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-8 pb-6 sm:px-8">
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

      <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
        <Suspense
          fallback={
            <div className="rounded-[32px] border border-[#DFD5C5] bg-[#FAF7F1] p-10 text-[14px] text-[#5C544D]">
              Checking portal authorization...
            </div>
          }
        >
          <AccessDeniedContent />
        </Suspense>
      </main>
    </div>
  );
}

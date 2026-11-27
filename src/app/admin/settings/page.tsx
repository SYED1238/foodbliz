import React from "react";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import {
  getPortalSessionContext,
  getSuperAdminEmailAllowlist,
} from "@/lib/portal/auth";
import { ASSET_BUCKET_NAME } from "@/lib/portal/constants";

export default async function AdminSettingsPage() {
  const session = await getPortalSessionContext();
  const allowlist = getSuperAdminEmailAllowlist();

  if (session.status !== "super_admin") {
    return null;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50]">
          SECURITY &amp; CONFIGURATION
        </p>
        <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817]">
          Portal Settings
        </h1>
        <p className="mt-1 text-[14px] text-[#5C544D]">
          Verification overview for FoodBliz Super Admin authentication, private
          storage isolation, and RLS enforcement.
        </p>
      </div>

      <div className="space-y-4 rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#E66B50]" />
          <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
            Super Admin Access Control
          </h2>
        </div>

        <div className="rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#82786F]">
            Active Signed-In Admin
          </p>
          <p className="mt-1 font-display text-[16px] font-bold text-[#191817]">
            {session.profile.email}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#82786F]">
            Server Allowlist (`FOODBLIZ_SUPER_ADMIN_EMAILS`)
          </p>
          {allowlist.length === 0 ? (
            <p className="mt-1 text-[13.5px] text-[#5C544D]">
              Managed via database `profiles.role = &apos;super_admin&apos;`. Add
              your email to <code>FOODBLIZ_SUPER_ADMIN_EMAILS</code> in{" "}
              <code>.env.local</code> for automatic allowlist synchronization.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {allowlist.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#191817] px-3 py-1 text-[12px] font-semibold text-[#FAF7F1]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#F3B34F]" />
                  <span>{email}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4">
            <p className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#82786F]">
              <Lock className="h-3.5 w-3.5 text-[#E66B50]" />
              <span>Private Storage Bucket</span>
            </p>
            <p className="mt-1 font-display text-[15px] font-bold text-[#191817]">
              {ASSET_BUCKET_NAME} (Private · Signed URLs)
            </p>
          </div>

          <div className="rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4">
            <p className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#82786F]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#E66B50]" />
              <span>Row-Level Security</span>
            </p>
            <p className="mt-1 font-display text-[15px] font-bold text-[#191817]">
              Enforced Across All 4 Tables + Storage
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Info,
  LayoutDashboard,
  LogOut,
  X,
} from "lucide-react";
import {
  preparePortalAccessPreview,
  type PortalKind,
  type PortalLookupPreviewResult,
} from "@/lib/integrations";
import { useAuth } from "./AuthProvider";
import { GoogleSignInButton } from "./GoogleSignInButton";

interface PortalAccessModalProps {
  open: boolean;
  initialError?: string | null;
  onClose: () => void;
}

const PORTALS: {
  id: PortalKind;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "owner",
    label: "Owner Dashboard",
    description: "Restaurant operations & settings",
    icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "kitchen",
    label: "Kitchen Portal",
    description: "Incoming orders & preparation",
    icon: <ChefHat className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "rider",
    label: "Rider Portal",
    description: "Assigned deliveries & dispatch",
    icon: <Bike className="h-4 w-4" aria-hidden="true" />,
  },
];

export function PortalAccessModal({
  open,
  initialError = null,
  onClose,
}: PortalAccessModalProps) {
  const {
    user,
    configured,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOut,
  } = useAuth();

  const [selectedPortal, setSelectedPortal] = useState<PortalKind>("owner");
  const [partnerCode, setPartnerCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<PortalLookupPreviewResult | null>(
    null
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const displayedOAuthError = authError || initialError;
  const userName =
    (user?.user_metadata?.full_name as string | undefined) ??
    (user?.user_metadata?.name as string | undefined) ??
    user?.email ??
    "FoodBliz User";
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;

  const handleClose = () => {
    setError(null);
    setPreview(null);
    setPartnerCode("");
    clearAuthError();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerCode.trim().length < 3) {
      setError("Enter a restaurant partner code (at least 3 characters).");
      return;
    }
    setError(null);
    setPreview(preparePortalAccessPreview(selectedPortal, partnerCode));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[30px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close portal access dialog"
          className="absolute top-5 right-5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] transition-colors hover:bg-[#EDE5D8]"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E66B50]">
          FOODBLIZ SIGN IN
        </p>
        <h2
          id="portal-modal-title"
          className="mt-2 pr-8 font-display text-[24px] font-extrabold tracking-[-0.025em] text-[#191817]"
        >
          {user ? "Signed In to FoodBliz" : "Access Your FoodBliz Account"}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#5C544D]">
          {user
            ? "Your Google account session is active."
            : "Sign in with Google or access your restaurant's operational portal."}
        </p>

        {/* Primary Google Authentication Section */}
        <div className="mt-5 rounded-[22px] border border-[#DFD5C5] bg-[#F5F0E7] p-4">
          {user ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={userName}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-full border border-[#DFD5C5] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#191817] font-display text-[15px] font-bold text-[#FAF7F1]">
                    {userName.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[14.5px] font-bold text-[#191817]">
                    {userName}
                  </p>
                  <p className="truncate text-[12.5px] text-[#5C544D]">
                    {user.email}
                  </p>
                </div>
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-[#E66B50]"
                  aria-hidden="true"
                />
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/account"
                  onClick={handleClose}
                  className="flex min-h-[42px] flex-1 items-center justify-center rounded-full bg-[#191817] px-4 text-[13px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#2E2A27]"
                >
                  Open My Portal
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                  }}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#FAF7F1] px-4 text-[13px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <GoogleSignInButton
                onClick={() => signInWithGoogle()}
                disabled={!configured}
              />

              {displayedOAuthError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#E66B50]/14 px-3.5 py-2 text-[12.5px] font-medium text-[#A9351C]"
                >
                  {displayedOAuthError}
                </p>
              )}

              {!configured && (
                <p className="text-[12px] text-[#5C544D]">
                  Add Supabase project public keys in <code>.env.local</code>{" "}
                  and enable Google OAuth in Supabase Auth to activate login.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#DFD5C5]" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#82786F]">
            Or Workspace Code
          </span>
          <div className="h-px flex-1 bg-[#DFD5C5]" />
        </div>

        {/* Isolated Partner Code Selector */}
        <div className="space-y-2">
          {PORTALS.map((portal) => {
            const active = selectedPortal === portal.id;
            return (
              <button
                key={portal.id}
                type="button"
                onClick={() => {
                  setSelectedPortal(portal.id);
                  setPreview(null);
                }}
                className={`flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? "border-[#E66B50] bg-[#EDE5D8]"
                    : "border-[#DFD5C5] bg-[#F5F0E7] hover:bg-[#EDE5D8]/60"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? "bg-[#191817] text-[#F3B34F]"
                      : "bg-[#FAF7F1] text-[#191817]"
                  }`}
                >
                  {portal.icon}
                </span>
                <div>
                  <p className="font-display text-[13.5px] font-bold text-[#191817]">
                    {portal.label}
                  </p>
                  <p className="text-[11.5px] text-[#5C544D]">
                    {portal.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          <div>
            <label
              htmlFor="partner-code-input"
              className="block text-[12px] font-semibold text-[#24211E]"
            >
              Restaurant Partner Code
            </label>
            <input
              id="partner-code-input"
              type="text"
              value={partnerCode}
              onChange={(e) => setPartnerCode(e.target.value)}
              placeholder="ENTER PARTNER CODE"
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[13.5px] uppercase tracking-wider text-[#191817] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#82786F] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#E66B50]/12 px-3.5 py-2 text-[12.5px] font-medium text-[#B73E24]"
            >
              {error}
            </p>
          )}

          {preview ? (
            <div className="rounded-2xl border border-[#DFD5C5] bg-[#EDE5D8]/75 p-3.5 text-[12.5px] text-[#24211E]">
              <p className="font-semibold text-[#191817]">
                Frontend Presentation Ready
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#5C544D]">
                {preview.message}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-2xl bg-[#EDE5D8]/75 px-3 py-2 text-[11.5px] text-[#5C544D]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E66B50]" aria-hidden="true" />
              <span>
                Partner code lookup is an isolated frontend presentation in{" "}
                <code>src/lib/integrations.ts</code>.
              </span>
            </div>
          )}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-full bg-[#191817] px-6 py-3 text-[13.5px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#2E2A27]"
          >
            Continue to Portal Presentation
          </button>
        </form>
      </div>
    </div>
  );
}

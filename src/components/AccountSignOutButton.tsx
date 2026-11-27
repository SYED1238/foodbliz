"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "./AuthProvider";

export function AccountSignOutButton() {
  const { signOut } = useAuth();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#DFD5C5] bg-[#EDE5D8] px-5 py-2.5 text-[14px] font-semibold text-[#191817] transition-colors hover:bg-[#E2D6C3] disabled:opacity-60"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
    </button>
  );
}

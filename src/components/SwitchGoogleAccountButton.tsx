"use client";

import React from "react";
import { useAuth } from "./AuthProvider";
import { GoogleSignInButton } from "./GoogleSignInButton";

export function SwitchGoogleAccountButton() {
  const { signInWithGoogle, configured } = useAuth();

  return (
    <div className="sm:w-64">
      <GoogleSignInButton
        label="Try Another Google Account"
        disabled={!configured}
        onClick={() => signInWithGoogle("/portal")}
      />
    </div>
  );
}

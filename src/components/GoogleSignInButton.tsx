"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";

interface GoogleSignInButtonProps {
  onClick: () => Promise<void>;
  disabled?: boolean;
  label?: string;
}

export function GoogleSignInButton({
  onClick,
  disabled = false,
  label = "Continue with Google",
}: GoogleSignInButtonProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleClick = async () => {
    if (submitting || disabled) return;
    setSubmitting(true);
    try {
      await onClick();
    } finally {
      // Keep spinner brief if OAuth redirect initiates; restore on error.
      setTimeout(() => setSubmitting(false), 1500);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || submitting}
      className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#D4C7B4] bg-[#FFFFFF] px-5 py-3 text-[14.5px] font-semibold text-[#191817] shadow-[0_8px_20px_-12px_rgba(25,24,23,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#191817]/40 hover:bg-[#FAF7F1] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {submitting ? (
        <Loader2 className="h-4.5 w-4.5 animate-spin text-[#E66B50]" aria-hidden="true" />
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.2 7.21 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.02 14.01c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.25H1.01A11.98 11.98 0 0 0 0 11.7c0 1.94.46 3.77 1.01 5.45l4.01-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.01 6.85l4.01 3.14c.98-2.95 3.73-5.24 6.98-5.24Z"
          />
        </svg>
      )}
      <span>{submitting ? "Connecting to Google..." : label}</span>
    </button>
  );
}

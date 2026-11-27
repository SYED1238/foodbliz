"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import {
  prepareDemoInquiryPreview,
  type DemoInquiryPayload,
  type DemoInquiryPreviewResult,
} from "@/lib/integrations";

interface DemoRequestModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM: DemoInquiryPayload = {
  restaurantName: "",
  contactName: "",
  email: "",
  focusArea: "full-ecosystem",
  notes: "",
};

export function DemoRequestModal({ open, onClose }: DemoRequestModalProps) {
  const [form, setForm] = useState<DemoInquiryPayload>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<DemoInquiryPreviewResult | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    setError(null);
    setPreview(null);
    setForm(INITIAL_FORM);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.restaurantName.trim() || !form.contactName.trim()) {
      setError("Please provide your restaurant name and contact name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid work email address.");
      return;
    }
    setError(null);
    setPreview(prepareDemoInquiryPreview(form));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-[30px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close demo request dialog"
          className="absolute top-5 right-5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] transition-colors hover:bg-[#EDE5D8]"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {!preview ? (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E66B50]">
              BOOK A DEMO · CONTACT FOODBLIZ
            </p>
            <h2
              id="demo-modal-title"
              className="mt-2 font-display text-[26px] font-extrabold tracking-[-0.025em] text-[#191817]"
            >
              Launch Your Restaurant&apos;s Own Digital Platform.
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#5C544D]">
              Share your restaurant details to prepare a tailored walkthrough of
              FoodBliz&apos;s ordering storefront, kitchen portal, owner dashboard,
              and rider workflow.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="demo-restaurant"
                    className="block text-[12.5px] font-semibold text-[#24211E]"
                  >
                    Restaurant Name
                  </label>
                  <input
                    id="demo-restaurant"
                    type="text"
                    required
                    value={form.restaurantName}
                    onChange={(e) =>
                      setForm({ ...form, restaurantName: e.target.value })
                    }
                    placeholder="e.g. Bistro Ember"
                    className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] placeholder:text-[#82786F] focus:border-[#E66B50] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="demo-contact"
                    className="block text-[12.5px] font-semibold text-[#24211E]"
                  >
                    Your Name
                  </label>
                  <input
                    id="demo-contact"
                    type="text"
                    required
                    value={form.contactName}
                    onChange={(e) =>
                      setForm({ ...form, contactName: e.target.value })
                    }
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] placeholder:text-[#82786F] focus:border-[#E66B50] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="demo-email"
                  className="block text-[12.5px] font-semibold text-[#24211E]"
                >
                  Work Email
                </label>
                <input
                  id="demo-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="owner@yourrestaurant.com"
                  className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] placeholder:text-[#82786F] focus:border-[#E66B50] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="demo-focus"
                  className="block text-[12.5px] font-semibold text-[#24211E]"
                >
                  Primary Interest
                </label>
                <select
                  id="demo-focus"
                  value={form.focusArea}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      focusArea: e.target
                        .value as DemoInquiryPayload["focusArea"],
                    })
                  }
                  className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
                >
                  <option value="full-ecosystem">
                    Complete FoodBliz Ecosystem
                  </option>
                  <option value="ordering-website">
                    Restaurant-Branded Ordering Website
                  </option>
                  <option value="kitchen-delivery">
                    Kitchen Portal &amp; Rider Workflow
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="demo-notes"
                  className="block text-[12.5px] font-semibold text-[#24211E]"
                >
                  Notes (Optional)
                </label>
                <textarea
                  id="demo-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Tell us about your restaurant goals..."
                  className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] placeholder:text-[#82786F] focus:border-[#E66B50] focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#E66B50]/12 px-3.5 py-2 text-[13px] font-medium text-[#B73E24]"
                >
                  {error}
                </p>
              )}

              <div className="flex items-start gap-2 rounded-2xl bg-[#EDE5D8]/75 px-3.5 py-2.5 text-[12px] text-[#5C544D]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E66B50]" aria-hidden="true" />
                <span>
                  Frontend presentation only — no backend CRM endpoint is wired
                  here yet.
                </span>
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#E66B50] px-6 py-3.5 text-[14px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D]"
              >
                Prepare Demo Request
              </button>
            </form>
          </>
        ) : (
          <div className="py-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E66B50]/15 text-[#E66B50]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-[24px] font-extrabold text-[#191817]">
              Demo Inquiry Formatted
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#5C544D]">
              Your inquiry for{" "}
              <strong className="text-[#191817]">
                {preview.payload.restaurantName}
              </strong>{" "}
              ({preview.payload.email}) has been validated in the frontend
              presentation layer.
            </p>
            <div className="mt-4 rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4 text-[12.5px] text-[#5C544D]">
              <p className="font-semibold text-[#191817]">
                Integration Isolation Notice
              </p>
              <p className="mt-1">
                No external submission was sent because backend persistence is
                intentionally decoupled in <code>src/lib/integrations.ts</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full cursor-pointer rounded-full bg-[#191817] px-6 py-3 text-[14px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#2E2A27]"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

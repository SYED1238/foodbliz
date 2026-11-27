import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export const metadata: Metadata = {
  title: "Terms & Conditions — FoodBliz",
  description: "FoodBliz platform terms and service conditions overview.",
};

export default function TermsPage() {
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
        <div className="rounded-[32px] border border-[#DFD5C5] bg-[#FAF7F1] p-7 sm:p-11">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#E66B50]">
            LEGAL &amp; TERMS
          </p>
          <h1 className="mt-2 font-display text-[32px] font-extrabold tracking-[-0.03em] text-[#191817] sm:text-[42px]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-[14px] text-[#82786F]">
            FoodBliz Restaurant Technology Platform
          </p>

          <div className="mt-8 space-y-6 text-[15px] leading-[1.75] text-[#5C544D]">
            <section>
              <h2 className="font-display text-[18px] font-bold text-[#191817]">
                1. Platform Scope
              </h2>
              <p className="mt-2">
                FoodBliz provides restaurant digital ordering and operational
                workflow software comprising a customer ordering storefront,
                kitchen management portal, owner dashboard, and delivery rider
                portal.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[18px] font-bold text-[#191817]">
                2. Restaurant Brand &amp; Content Ownership
              </h2>
              <p className="mt-2">
                Participating restaurants retain full ownership of their brand
                identity, menu offerings, operational policies, and direct
                customer relationships built through their FoodBliz storefront.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[18px] font-bold text-[#191817]">
                3. Agreement Governance
              </h2>
              <p className="mt-2">
                Commercial service terms, onboarding timelines, and operational
                SLAs are finalized directly between FoodBliz and each restaurant
                partner upon onboarding.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export const metadata: Metadata = {
  title: "Privacy Policy — FoodBliz",
  description: "FoodBliz privacy principles and data stewardship notice.",
};

export default function PrivacyPage() {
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
            LEGAL &amp; TRUST
          </p>
          <h1 className="mt-2 font-display text-[32px] font-extrabold tracking-[-0.03em] text-[#191817] sm:text-[42px]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-[14px] text-[#82786F]">
            FoodBliz Restaurant Technology Ecosystem
          </p>

          <div className="mt-8 space-y-6 text-[15px] leading-[1.75] text-[#5C544D]">
            <section>
              <h2 className="font-display text-[18px] font-bold text-[#191817]">
                1. Restaurant-Owned Customer Relationships
              </h2>
              <p className="mt-2">
                FoodBliz is designed to help restaurants establish and operate
                their own digital ordering presence and direct customer
                relationships rather than placing a third-party marketplace
                between a restaurant and its diners.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[18px] font-bold text-[#191817]">
                2. Information Collected on This Site
              </h2>
              <p className="mt-2">
                This marketing site presents FoodBliz&apos;s platform overview
                and onboarding workflow. Demo inquiry and partner portal forms on
                this site are frontend presentations that validate user input
                locally and do not transmit or store personal data until connected
                to a production backend service.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[18px] font-bold text-[#191817]">
                3. Operational Security &amp; Updates
              </h2>
              <p className="mt-2">
                When deploying FoodBliz for a live restaurant storefront, Kitchen
                Portal, Owner Dashboard, or Rider Portal, restaurant operators
                should publish their specific jurisdiction-compliant privacy
                disclosures and data retention policies here.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

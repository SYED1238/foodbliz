"use client";

import React from "react";
import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { SectionContainer } from "./SectionContainer";
import { FOODBLIZ_WHATSAPP_URL } from "@/data/foodbliz";

interface FooterProps {
  onOpenLogin: () => void;
}

export function Footer({ onOpenLogin }: FooterProps) {
  return (
    <footer className="mt-8 border-t border-[#DFD5C5] bg-[#EDE5D8] text-[#24211E] sm:mt-12">
      <SectionContainer className="py-10 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              href="/"
              aria-label="FoodBliz Home"
              className="inline-block rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E66B50]"
            >
              <BrandMark />
            </Link>
            <p className="mt-4 font-display text-[15px] font-bold text-[#191817]">
              Your Restaurant. Your Platform. Your Customers.
            </p>
            <p className="mt-2.5 max-w-sm text-[14px] leading-relaxed text-[#5C544D]">
              Restaurant technology infrastructure empowering restaurants with
              their own ordering websites, kitchen coordination, owner
              controls, and rider workflows.
            </p>

            {/* Social Media Links — temporarily hidden until official handles are added
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FoodBliz on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4C7B4] bg-[#FAF7F1] text-[#191817] transition-colors hover:border-[#E66B50] hover:text-[#E66B50]"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FoodBliz on LinkedIn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4C7B4] bg-[#FAF7F1] text-[#191817] transition-colors hover:border-[#E66B50] hover:text-[#E66B50]"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>

              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FoodBliz on X"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4C7B4] bg-[#FAF7F1] text-[#191817] transition-colors hover:border-[#E66B50] hover:text-[#E66B50]"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                  <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                </svg>
              </a>
            </div>
            */}
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.14em] text-[#82786F]">
                FoodBliz
              </h3>
              <ul className="mt-4 space-y-3 text-[14px]">
                <li>
                  <a
                    href="#about"
                    className="font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    About FoodBliz
                  </a>
                </li>
                <li>
                  <a
                    href="#solutions"
                    className="font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    Solutions
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.14em] text-[#82786F]">
                Access & Contact
              </h3>
              <ul className="mt-4 space-y-3 text-[14px]">
                <li>
                  <a
                    href={FOODBLIZ_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cursor-pointer font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href={FOODBLIZ_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cursor-pointer font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    Book a Demo
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="cursor-pointer font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    Partner Login
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.14em] text-[#82786F]">
                Legal
              </h3>
              <ul className="mt-4 space-y-3 text-[14px]">
                <li>
                  <Link
                    href="/privacy"
                    className="font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="font-medium text-[#24211E] transition-colors hover:text-[#E66B50]"
                  >
                    Terms &amp; Conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#D6C9B6] pt-7 text-[13px] text-[#5C544D] sm:flex-row sm:items-center">
          <p>&copy; 2026 FoodBliz. All rights reserved.</p>
          <p className="font-medium text-[#24211E]">
            Restaurant-Owned Digital Ordering &amp; Delivery Infrastructure
          </p>
        </div>
      </SectionContainer>
    </footer>
  );
}

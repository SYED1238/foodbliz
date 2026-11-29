"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight, Bike, ChefHat, Globe, Sparkles } from "lucide-react";
import { SectionContainer } from "./SectionContainer";
import { Reveal } from "./Reveal";
import { FOODBLIZ_WHATSAPP_URL } from "@/data/foodbliz";

export function BentoGallery() {
  return (
    <SectionContainer id="features" className="py-10 sm:py-20 lg:py-24">
      <Reveal>
        <div className="mb-6 flex flex-col justify-between gap-3 sm:mb-12 sm:gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50] sm:text-[12px]">
              PLATFORM ARCHITECTURE
            </p>
            <h2 className="mt-2 font-display text-[25px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#191817] sm:mt-2.5 sm:text-[40px] lg:text-[44px]">
              Designed Around Your Restaurant, Not a Marketplace Feed.
            </h2>
          </div>
          <p className="max-w-md text-[13.5px] leading-relaxed text-[#5C544D] sm:text-[15px]">
            Every surface in FoodBliz works together so your restaurant presents
            its own brand, manages kitchen flow, and coordinates delivery seamlessly.
          </p>
        </div>
      </Reveal>

      {/* Asymmetric Bento Mosaic mirroring Reference Image on both Desktop and Mobile */}
      <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-12 lg:gap-6">
        {/* LEFT COLUMN: 1. Large Card + Dark-to-Coral Banner */}
        <div className="flex flex-col gap-3 sm:gap-5 lg:col-span-6 lg:gap-6">
          <Reveal className="flex h-full flex-col gap-3 sm:gap-5 lg:gap-6">
            {/* Large Food Visual for Card 1 */}
            <div className="group fb-hover-card relative min-h-[215px] flex-1 overflow-hidden rounded-[22px] border border-[#DFD5C5]/70 bg-[#191817] sm:min-h-[380px] sm:rounded-[30px]">
              <Image
                src="/images/bento-storefront.jpg"
                alt="Plated Mediterranean dish on dark slate showcasing a restaurant's own branded ordering website"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="fb-image-zoom object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191817]/75 via-transparent to-[#191817]/15"
              />

              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#191817]/75 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.09em] text-[#FAF7F1] backdrop-blur-md sm:top-5 sm:left-5 sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-[11px]">
                <Globe className="h-3 w-3 text-[#F3B34F] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span>Dedicated Branded Website</span>
              </div>

              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#191817]/78 px-3 py-2 text-[#FAF7F1] backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:gap-3 sm:rounded-2xl sm:px-4 sm:py-3">
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.1em] text-[#F3B34F] sm:text-[11px]">
                    Direct Storefront
                  </p>
                  <p className="font-display text-[13px] font-bold sm:text-[15px]">
                    Your Brand Front and Center
                  </p>
                </div>
                <span className="rounded-full bg-[#FAF7F1]/14 px-2.5 py-0.5 text-[10px] font-medium text-[#FAF7F1] sm:px-3 sm:py-1 sm:text-[11px]">
                  Direct Ordering
                </span>
              </div>
            </div>

            {/* Bottom-Left Dark-to-Coral Gradient Card completing Card 1 */}
            <div className="fb-dark-coral-gradient fb-hover-card rounded-[22px] p-4.5 text-[#FAF7F1] shadow-[0_22px_45px_-22px_rgba(25,24,23,0.42)] sm:rounded-[28px] sm:p-8">
              <div className="grid grid-cols-1 items-end gap-3.5 sm:grid-cols-12 sm:gap-5">
                <div className="sm:col-span-8">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#F3B34F] sm:text-[11px]">
                    01 · RESTAURANT STOREFRONT
                  </p>
                  <h3 className="mt-1 font-display text-[18px] font-extrabold leading-tight tracking-[-0.02em] sm:mt-1.5 sm:text-[26px]">
                    Restaurant-branded ordering website
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#FAF7F1]/82 sm:mt-2.5 sm:text-[14px]">
                    Give customers a dedicated, restaurant-owned website where your
                    menu, atmosphere, and direct ordering flow belong entirely to
                    you.
                  </p>
                </div>
                <div className="flex sm:col-span-4 sm:justify-end">
                  <a
                    href="#solutions"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F1] px-4 py-2 text-[12px] font-bold text-[#191817] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#EDE5D8] sm:px-5 sm:py-2.5 sm:text-[13px]"
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#E66B50] sm:h-4 sm:w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* RIGHT COLUMN: 2x2 Bento Sub-Grid preserved on Mobile (Cards 2, 3, 4, 5) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:col-span-6 lg:gap-6">
          {/* Card 2 — Medium Card: Smart Kitchen Management */}
          <Reveal delayMs={60}>
            <article className="group fb-hover-card relative flex min-h-[188px] flex-col justify-between overflow-hidden rounded-[20px] border border-[#DFD5C5]/70 bg-[#191817] p-3.5 sm:min-h-[285px] sm:rounded-[28px] sm:p-6">
              <Image
                src="/images/bento-kitchen.jpg"
                alt="Restaurant pass counter with glazed culinary dish symbolizing smart kitchen management"
                fill
                sizes="(max-width: 1024px) 48vw, 24vw"
                className="fb-image-zoom object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191817]/95 via-[#191817]/55 via-50% to-[#191817]/15"
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#191817]/75 px-2 py-0.5 text-[9.5px] font-semibold text-[#FAF7F1] backdrop-blur-md sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[11px]">
                  <ChefHat className="h-3 w-3 text-[#F3B34F] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  Kitchen Portal
                </span>
              </div>

              <div className="relative z-10">
                <h3 className="font-display text-[14px] font-extrabold leading-tight tracking-[-0.02em] text-[#FAF7F1] sm:text-[21px] sm:leading-snug">
                  Smart kitchen management
                </h3>
                <p className="mt-1 text-[10.5px] leading-[1.38] text-[#FAF7F1]/85 sm:mt-1.5 sm:text-[13.5px] sm:leading-relaxed">
                  Receive incoming orders clearly and coordinate kitchen prep.
                </p>
              </div>
            </article>
          </Reveal>

          {/* Card 3 — Orange Promotional Card: Own Your Digital Storefront */}
          <Reveal delayMs={120}>
            <article className="fb-amber-coral-gradient fb-hover-card flex min-h-[188px] flex-col justify-between rounded-[20px] p-3.5 text-[#191817] shadow-[0_20px_42px_-22px_rgba(230,107,80,0.45)] sm:min-h-[285px] sm:rounded-[28px] sm:p-7">
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-[#191817]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.09em] text-[#191817] sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[11px]">
                  <Sparkles className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>Direct Brand</span>
                </div>
                <h3 className="mt-2.5 font-display text-[14.5px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#191817] sm:mt-4 sm:text-[23px] sm:leading-[1.12] sm:tracking-[-0.025em]">
                  Own your digital storefront
                </h3>
                <p className="mt-1 text-[10.5px] leading-[1.38] text-[#191817]/82 sm:mt-2.5 sm:text-[14px] sm:leading-relaxed">
                  Build direct relationships instead of relying on marketplaces.
                </p>
              </div>

              <div className="mt-3 sm:mt-6">
                <a
                  href={FOODBLIZ_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#191817] px-3 py-1.5 text-[10.5px] font-semibold text-[#FAF7F1] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2E2A27] sm:gap-1.5 sm:px-5 sm:py-2.5 sm:text-[13px]"
                >
                  <span>Book a Demo</span>
                  <ArrowUpRight className="h-3 w-3 text-[#F3B34F] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          </Reveal>

          {/* Card 4 — Dark Card: Delivery Rider Management */}
          <Reveal delayMs={150}>
            <article className="fb-hover-card flex min-h-[188px] flex-col justify-between rounded-[20px] border border-[#2C2824] bg-[#191817] p-3.5 text-[#FAF7F1] shadow-[0_22px_45px_-22px_rgba(25,24,23,0.45)] sm:min-h-[285px] sm:rounded-[28px] sm:p-7">
              <div>
                <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/6 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.09em] text-[#F3B34F] sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[11px]">
                  <Bike className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>Rider Dispatch</span>
                </div>
                <h3 className="mt-2.5 font-display text-[14.5px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#FAF7F1] sm:mt-4 sm:text-[23px] sm:leading-[1.12] sm:tracking-[-0.025em]">
                  Delivery rider management
                </h3>
                <p className="mt-1 text-[10.5px] leading-[1.38] text-[#FAF7F1]/76 sm:mt-2.5 sm:text-[14px] sm:leading-relaxed">
                  Keep assigned orders and doorstep handoffs coordinated.
                </p>
              </div>

              <div className="mt-3 sm:mt-6">
                <a
                  href="#solutions"
                  className="inline-flex items-center gap-1 rounded-full bg-[#E66B50] px-3 py-1.5 text-[10.5px] font-semibold text-[#FAF7F1] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D4583D] sm:gap-1.5 sm:px-5 sm:py-2.5 sm:text-[13px]"
                >
                  <span>Rider Flow</span>
                  <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          </Reveal>

          {/* Card 5 — Food Photography Card: Beautiful Customer Ordering Experience */}
          <Reveal delayMs={190}>
            <article className="group fb-hover-card relative flex min-h-[188px] flex-col justify-between overflow-hidden rounded-[20px] border border-[#DFD5C5]/70 bg-[#191817] p-3.5 sm:min-h-[285px] sm:rounded-[28px] sm:p-6">
              <Image
                src="/images/bento-customer-bowls.jpg"
                alt="Two artisan bowls in matte stoneware illustrating a refined customer ordering experience"
                fill
                sizes="(max-width: 1024px) 48vw, 24vw"
                className="fb-image-zoom object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191817]/95 via-[#191817]/55 via-50% to-transparent"
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#191817]/75 px-2 py-0.5 text-[9.5px] font-semibold text-[#F3B34F] backdrop-blur-md sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[11px]">
                  <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  Guest Ordering
                </span>
              </div>

              <div className="relative z-10">
                <h3 className="font-display text-[13.5px] font-extrabold leading-tight tracking-[-0.02em] text-[#FAF7F1] sm:text-[21px] sm:leading-snug">
                  Beautiful customer ordering experience
                </h3>
                <p className="mt-1 text-[10.5px] leading-[1.38] text-[#FAF7F1]/85 sm:mt-1.5 sm:text-[13.5px] sm:leading-relaxed">
                  Present every dish cleanly so guests love ordering direct.
                </p>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </SectionContainer>
  );
}

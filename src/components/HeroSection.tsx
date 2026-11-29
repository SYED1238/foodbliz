"use client";

import React from "react";
import Image from "next/image";
import { ArrowDownRight, Calendar, Sparkles } from "lucide-react";
import { SectionContainer } from "./SectionContainer";
import { Reveal } from "./Reveal";
import { FOODBLIZ_WHATSAPP_URL } from "@/data/foodbliz";

export function HeroSection() {
  return (
    <SectionContainer id="home" className="pt-3 pb-4 sm:pt-10 sm:pb-8 lg:pt-12 lg:pb-10">
      <div className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Side: Editorial Typography & Actions */}
        <div className="lg:col-span-6">
          <Reveal>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DFD5C5] bg-[#FAF7F1] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C544D]">
              <Sparkles className="h-3.5 w-3.5 text-[#E66B50]" aria-hidden="true" />
              <span>Your Restaurant. Your Platform. Your Customers.</span>
            </div>

            <h1 className="font-display text-[40px] font-extrabold uppercase leading-[1.02] tracking-[-0.035em] text-[#191817] sm:text-[52px] xl:text-[60px]">
              YOUR RESTAURANT.
              <br />
              YOUR BRAND.
              <br />
              YOUR DIGITAL{" "}
              <span className="bg-gradient-to-r from-[#E66B50] to-[#D9822B] bg-clip-text text-transparent">
                EMPIRE.
              </span>
            </h1>

            <p className="mt-6 max-w-[500px] text-[16px] leading-[1.68] text-[#5C544D] sm:text-[17px]">
              Take control of your restaurant&apos;s digital future. Launch your own
              ordering platform, manage operations and build direct relationships
              with your customers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#features"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#191817] px-7 py-3 text-[14px] font-semibold text-[#FAF7F1] shadow-[0_14px_28px_-14px_rgba(25,24,23,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2E2A27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E66B50]"
              >
                Explore FoodBliz
              </a>

              <a
                href={FOODBLIZ_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#DFD5C5] bg-[#EDE5D8] px-6 py-3 text-[14px] font-semibold text-[#191817] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C9B9A2] hover:bg-[#E5DAC8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191817]"
              >
                <Calendar className="h-4 w-4 text-[#E66B50]" aria-hidden="true" />
                <span>Book a Demo</span>
              </a>

              <a
                href="#solutions"
                aria-label="Jump to Four Connected Experiences"
                className="hidden h-12 w-12 items-center justify-center rounded-full border border-[#DFD5C5] bg-[#FAF7F1] text-[#191817] transition-all duration-200 hover:border-[#E66B50] hover:text-[#E66B50] sm:inline-flex"
              >
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>

        {/* Right Side: Rounded Food Photography + Floating Platform Status Card */}
        <div className="lg:col-span-6">
          <Reveal delayMs={110}>
            <div className="relative">
              {/* Subtle warm ambient halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-[44px] bg-gradient-to-tr from-[#E66B50]/18 via-[#F3B34F]/12 to-transparent blur-2xl"
              />

              <div className="group relative aspect-[4/3.1] w-full overflow-hidden rounded-[24px] border border-[#DFD5C5]/70 bg-[#C8553D] shadow-[0_32px_64px_-28px_rgba(25,24,23,0.28)] sm:aspect-[4/3.35] sm:rounded-[36px]">
                <Image
                  src="/images/hero-spread.jpg"
                  alt="Artisanal restaurant plates styled on a warm terracotta table representing the FoodBliz direct ordering ecosystem"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="fb-image-zoom object-cover"
                />

                {/* Subtle edge depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191817]/35 via-transparent to-transparent"
                />

                {/* Top-right subtle decorative architectural marker */}
                <div className="pointer-events-none absolute top-4 right-4 hidden rounded-full border border-white/25 bg-[#191817]/55 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] text-[#FAF7F1] backdrop-blur-md sm:inline-flex">
                  RESTAURANT INFRASTRUCTURE
                </div>

                {/* Floating Platform Status Card (mirrors bottom pill on reference hero image) */}
                <div className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-5 sm:bottom-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-white/60 bg-[#FAF7F1]/94 px-3 py-2 shadow-[0_18px_40px_-14px_rgba(25,24,23,0.35)] backdrop-blur-md sm:rounded-full sm:px-5 sm:py-3">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2 shrink-0 sm:h-2.5 sm:w-2.5">
                        <span className="fb-pulse-dot absolute inline-flex h-full w-full rounded-full bg-[#E66B50]" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E66B50] sm:h-2.5 sm:w-2.5" />
                      </span>
                      <span className="font-display text-[11.5px] font-bold tracking-[-0.01em] text-[#191817] sm:text-[13px]">
                        FoodBliz Ecosystem
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                      {["Storefront", "Kitchen", "Owner", "Rider"].map((node) => (
                        <span
                          key={node}
                          className="rounded-full bg-[#EDE5D8] px-2 py-0.5 text-[9.5px] font-semibold text-[#24211E] sm:px-2.5 sm:py-1 sm:text-[11px]"
                        >
                          {node}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </SectionContainer>
  );
}

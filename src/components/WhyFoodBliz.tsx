import React from "react";
import Image from "next/image";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { WHY_FOODBLIZ_POINTS } from "@/data/foodbliz";
import { SectionContainer } from "./SectionContainer";
import { Reveal } from "./Reveal";

interface WhyFoodBlizProps {
  onOpenDemo: () => void;
}

export function WhyFoodBliz({ onOpenDemo }: WhyFoodBlizProps) {
  return (
    <SectionContainer id="about" className="py-10 sm:py-20 lg:py-24">
      <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Editorial Soft Cream Panel (mirrors lower-left cream card in reference) */}
        <div className="lg:col-span-6">
          <Reveal>
            <div className="rounded-[24px] border border-[#DDD2C0] bg-[#EDE5D8] p-5 sm:rounded-[34px] sm:p-10 lg:p-11">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F1] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E66B50] sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WHY FOODBLIZ?</span>
              </div>

              <h2 className="mt-3.5 font-display text-[22px] font-extrabold uppercase leading-[1.08] tracking-[-0.03em] text-[#191817] sm:mt-5 sm:text-[36px] lg:text-[40px]">
                STOP RENTING YOUR CUSTOMER RELATIONSHIPS. START BUILDING YOUR OWN.
              </h2>

              <p className="mt-3 text-[13px] leading-[1.6] text-[#5C544D] sm:mt-5 sm:text-[15.5px] sm:leading-[1.7]">
                When restaurants depend exclusively on third-party delivery
                marketplaces, another platform owns the storefront, the ordering
                experience, and the relationship with your diners. FoodBliz gives
                your restaurant dedicated digital infrastructure so your brand
                stays in control of every interaction.
              </p>

              <ul className="mt-4 space-y-2 sm:mt-7 sm:space-y-3">
                {WHY_FOODBLIZ_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-2.5 rounded-xl border border-[#DFD5C5] bg-[#FAF7F1] px-3 py-2 text-[12.5px] font-semibold text-[#191817] sm:gap-3.5 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-[14.5px]"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E66B50] text-[#FAF7F1] sm:h-6 sm:w-6">
                      <Check className="h-3 w-3 stroke-[2.5] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-8">
                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#191817] px-5 py-2 text-[13px] font-semibold text-[#FAF7F1] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2E2A27] sm:min-h-[46px] sm:px-6 sm:py-2.5 sm:text-[14px]"
                >
                  <span>Build Your Platform</span>
                  <ArrowRight className="h-4 w-4 text-[#F3B34F]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right: Matte Black Plate Photography + Overlapping Dark Architecture Preview */}
        <div className="lg:col-span-6">
          <Reveal delayMs={110}>
            <div className="relative">
              <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-[24px] border border-[#2C2824] bg-[#191817] shadow-[0_32px_64px_-28px_rgba(25,24,23,0.34)] sm:aspect-square sm:rounded-[34px]">
                <Image
                  src="/images/why-black-plate.jpg"
                  alt="Vibrant roasted citrus and heirloom culinary plating on a matte black ceramic plate"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="fb-image-zoom object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191817]/80 via-transparent to-transparent"
                />
              </div>

              {/* Overlapping Dark Charcoal Architecture Card preserved on Mobile & Desktop */}
              <div className="relative z-10 mx-2.5 -mt-10 rounded-[20px] border border-[#2C2824] bg-[#191817] p-4 text-[#FAF7F1] shadow-[0_26px_54px_-20px_rgba(25,24,23,0.48)] sm:mx-6 sm:-mt-20 sm:rounded-[28px] sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#F3B34F] sm:text-[11px] sm:tracking-[0.14em]">
                      OWNED DIGITAL INFRASTRUCTURE
                    </p>
                    <h3 className="mt-1 font-display text-[15px] font-extrabold tracking-[-0.02em] sm:text-[20px]">
                      Direct From Your Kitchen to Your Guest
                    </h3>
                  </div>
                  <span className="hidden rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-semibold text-[#FAF7F1] sm:inline-block">
                    Your Brand
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5 sm:mt-5 sm:gap-2.5">
                  {[
                    {
                      step: "Storefront",
                      detail: "Branded web presence",
                    },
                    {
                      step: "Operations",
                      detail: "Kitchen & owner sync",
                    },
                    {
                      step: "Fulfillment",
                      detail: "Direct rider workflow",
                    },
                  ].map((node) => (
                    <div
                      key={node.step}
                      className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 sm:rounded-2xl sm:px-3.5 sm:py-3"
                    >
                      <p className="font-display text-[11px] font-bold text-[#FAF7F1] sm:text-[13px]">
                        {node.step}
                      </p>
                      <p className="mt-0.5 text-[9.5px] leading-tight text-[#FAF7F1]/70 sm:text-[11.5px]">
                        {node.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </SectionContainer>
  );
}

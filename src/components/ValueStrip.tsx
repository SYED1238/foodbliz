import React from "react";
import { ChefHat, HeartHandshake, SlidersHorizontal, Store } from "lucide-react";
import { VALUE_STRIP_ITEMS, type ValueStripItem } from "@/data/foodbliz";
import { SectionContainer } from "./SectionContainer";
import { Reveal } from "./Reveal";

function StripIcon({ name }: { name: ValueStripItem["iconName"] }) {
  switch (name) {
    case "storefront":
      return <Store className="h-3.5 w-3.5 sm:h-4.5 sm:w-4.5" aria-hidden="true" />;
    case "sliders":
      return (
        <SlidersHorizontal
          className="h-3.5 w-3.5 sm:h-4.5 sm:w-4.5"
          aria-hidden="true"
        />
      );
    case "workflow":
      return <ChefHat className="h-3.5 w-3.5 sm:h-4.5 sm:w-4.5" aria-hidden="true" />;
    case "users":
      return (
        <HeartHandshake
          className="h-3.5 w-3.5 sm:h-4.5 sm:w-4.5"
          aria-hidden="true"
        />
      );
  }
}

export function ValueStrip() {
  return (
    <SectionContainer className="py-3 sm:py-6">
      <Reveal delayMs={80}>
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#191817] via-[#3A221A] via-55% to-[#C8533B] p-3 shadow-[0_24px_48px_-24px_rgba(25,24,23,0.38)] sm:rounded-[28px] sm:px-7 sm:py-5 lg:rounded-full">
          {/* Warm amber rim highlight on the right edge matching reference gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#F3B34F]/55 via-[#E66B50]/25 to-transparent"
          />

          <div className="relative z-10 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {VALUE_STRIP_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-2 rounded-xl bg-[#191817]/24 px-2.5 py-2 backdrop-blur-[2px] sm:gap-3.5 sm:rounded-2xl sm:px-3 lg:bg-transparent lg:px-1 lg:py-0.5 lg:backdrop-blur-none"
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border sm:h-11 sm:w-11 ${
                    idx >= 2
                      ? "border-[#FAF7F1]/35 bg-[#191817]/40 text-[#FAF7F1]"
                      : "border-[#F3B34F]/35 bg-[#FAF7F1]/10 text-[#F3B34F]"
                  }`}
                >
                  <StripIcon name={item.iconName} />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[11px] font-bold leading-tight tracking-[-0.01em] text-[#FAF7F1] sm:text-[14px] sm:leading-snug">
                    {item.title}
                  </p>
                  <p className="hidden text-[12px] leading-tight text-[#FAF7F1]/80 sm:block">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </SectionContainer>
  );
}

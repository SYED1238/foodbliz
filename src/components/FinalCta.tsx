"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { SectionContainer } from "./SectionContainer";
import { Reveal } from "./Reveal";
import { FOODBLIZ_WHATSAPP_URL } from "@/data/foodbliz";

export function FinalCta() {
  return (
    <SectionContainer className="py-6 sm:py-14 lg:py-16">
      <Reveal>
        <div className="fb-cta-gradient relative overflow-hidden rounded-[26px] border border-[#2F2A26] px-5 py-11 text-center text-[#FAF7F1] shadow-[0_32px_68px_-28px_rgba(25,24,23,0.48)] sm:rounded-[34px] sm:px-12 sm:py-20 lg:px-16 lg:py-24">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F3B34F] sm:text-[11.5px] sm:tracking-[0.18em]">
            YOUR RESTAURANT. YOUR PLATFORM. YOUR CUSTOMERS.
          </p>

          <h2 className="mx-auto mt-3 max-w-4xl font-display text-[25px] font-extrabold uppercase leading-[1.06] tracking-[-0.03em] sm:mt-4 sm:text-[46px] sm:leading-[1.04] sm:tracking-[-0.035em] lg:text-[56px]">
            YOUR RESTAURANT DESERVES ITS OWN DIGITAL HOME.
          </h2>

          <p className="mx-auto mt-3.5 max-w-xl text-[14px] leading-relaxed text-[#FAF7F1]/82 sm:mt-5 sm:text-[18px]">
            Build your restaurant&apos;s digital presence with FoodBliz.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:mt-9">
            <a
              href={FOODBLIZ_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#E66B50] px-7 py-3 text-[14px] font-semibold text-[#FAF7F1] shadow-[0_16px_34px_-12px_rgba(230,107,80,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D4583D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3B34F] sm:min-h-[52px] sm:px-8 sm:py-3.5 sm:text-[15px]"
            >
              <span>Let&apos;s Get Started</span>
              <ArrowUpRight
                className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </Reveal>
    </SectionContainer>
  );
}

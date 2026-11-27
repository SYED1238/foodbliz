import React from "react";
import { ArrowRight } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "@/data/foodbliz";
import { SectionContainer } from "./SectionContainer";
import { Reveal } from "./Reveal";

export function HowItWorks() {
  return (
    <SectionContainer id="how-it-works" className="py-10 sm:py-20 lg:py-24">
      <Reveal>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50] sm:text-[12px]">
            HOW IT WORKS
          </p>
          <h2 className="mt-2 font-display text-[25px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#191817] sm:mt-2.5 sm:text-[40px] lg:text-[44px]">
            Launch Your Restaurant&apos;s Ecosystem in Four Steps.
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#5C544D] sm:mt-4 sm:text-[15.5px]">
            A structured workflow from onboarding to daily service across your
            storefront, kitchen, owner controls, and riders.
          </p>
        </div>
      </Reveal>

      <div className="relative mt-7 sm:mt-12">
        {/* Subtle horizontal connector line on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-11 right-16 left-16 hidden h-px bg-gradient-to-r from-[#DFD5C5] via-[#E66B50]/60 to-[#F3B34F] lg:block"
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <Reveal key={step.number} delayMs={index * 80}>
              <article className="group fb-hover-card relative flex h-full flex-col justify-between rounded-[20px] border border-[#DFD5C5] bg-[#FAF7F1] p-4 sm:rounded-[28px] sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#191817] font-display text-[13px] font-extrabold tracking-tight text-[#FAF7F1] transition-colors duration-300 group-hover:bg-[#E66B50] sm:h-12 sm:w-12 sm:rounded-2xl sm:text-[17px]">
                      {step.number}
                    </span>

                    {index < HOW_IT_WORKS_STEPS.length - 1 && (
                      <ArrowRight
                        className="hidden h-4 w-4 text-[#C5B9A7] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#E66B50] lg:block"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-[14px] font-extrabold leading-snug tracking-[-0.02em] text-[#191817] sm:mt-6 sm:text-[20px]">
                    {step.title}
                  </h3>

                  <p className="mt-1.5 text-[11px] leading-[1.42] text-[#5C544D] sm:mt-2.5 sm:text-[14px] sm:leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-4 h-1 w-9 rounded-full bg-[#EDE5D8] transition-all duration-300 group-hover:w-16 group-hover:bg-gradient-to-r group-hover:from-[#E66B50] group-hover:to-[#F3B34F] sm:mt-6 sm:w-12 sm:group-hover:w-20" />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionContainer>
  );
}

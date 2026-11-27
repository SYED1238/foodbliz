"use client";

import React, { useState } from "react";
import {
  Bike,
  CheckCircle2,
  ChefHat,
  LayoutDashboard,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { CONNECTED_EXPERIENCES, type ExperienceItem } from "@/data/foodbliz";
import { SectionContainer } from "./SectionContainer";
import { Reveal } from "./Reveal";

function ExperiencePreview({ id }: { id: ExperienceItem["id"] }) {
  switch (id) {
    case "customer":
      return (
        <div className="mt-3 rounded-[16px] border border-[#DFD5C5] bg-[#F5F0E7] p-2.5 shadow-inner sm:mt-6 sm:rounded-[22px] sm:p-4">
          <div className="flex items-center justify-between border-b border-[#DFD5C5]/80 pb-2 sm:pb-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="h-2 w-2 rounded-full bg-[#E66B50] sm:h-2.5 sm:w-2.5" />
              <span className="font-display text-[10px] font-bold text-[#191817] sm:text-[12px]">
                <span className="sm:hidden">Storefront</span>
                <span className="hidden sm:inline">Your Restaurant Storefront</span>
              </span>
            </div>
            <span className="hidden rounded-full bg-[#FAF7F1] px-2.5 py-0.5 text-[10px] font-semibold text-[#5C544D] sm:inline-block">
              Direct Menu
            </span>
          </div>

          <div className="mt-2 hidden flex-wrap gap-1.5 sm:mt-3 sm:flex">
            <span className="rounded-full bg-[#191817] px-3 py-1 text-[10.5px] font-semibold text-[#FAF7F1]">
              Signature Plates
            </span>
            <span className="rounded-full bg-[#EDE5D8] px-3 py-1 text-[10.5px] font-medium text-[#5C544D]">
              Bowls
            </span>
            <span className="rounded-full bg-[#EDE5D8] px-3 py-1 text-[10.5px] font-medium text-[#5C544D]">
              Sides
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-1.5 rounded-xl bg-[#FAF7F1] px-2 py-2 sm:mt-3 sm:rounded-2xl sm:px-3.5 sm:py-2.5">
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E66B50]/14 text-[#E66B50] sm:flex">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#191817] sm:text-[12px]">
                  <span className="sm:hidden">Herb Plate</span>
                  <span className="hidden sm:inline">Citrus Herb Plate</span>
                </p>
                <p className="hidden text-[10.5px] text-[#82786F] sm:block">
                  Customized direct order
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[#E66B50] px-2 py-0.5 text-[9px] font-semibold text-[#FAF7F1] sm:px-3 sm:py-1 sm:text-[10.5px]">
              Order
            </span>
          </div>
        </div>
      );

    case "kitchen":
      return (
        <div className="mt-3 rounded-[16px] border border-white/12 bg-[#23201E] p-2.5 sm:mt-6 sm:rounded-[22px] sm:p-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 sm:pb-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <ChefHat className="h-3.5 w-3.5 text-[#F3B34F] sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="font-display text-[10px] font-bold text-[#FAF7F1] sm:text-[12px]">
                Order Queue
              </span>
            </div>
            <span className="hidden rounded-full bg-[#F3B34F]/16 px-2.5 py-0.5 text-[10px] font-semibold text-[#F3B34F] sm:inline-block">
              Synchronized
            </span>
          </div>

          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:mt-3 sm:grid-cols-3 sm:gap-2">
            {[
              { stage: "Incoming", pill: "Received", active: false },
              { stage: "Preparing", pill: "In Kitchen", active: true },
              { stage: "Ready", pill: "Pass Clear", active: false },
            ].map((col, idx) => (
              <div
                key={col.stage}
                className={`flex items-center justify-between rounded-xl border px-2 py-1 sm:block sm:rounded-2xl sm:p-2.5 ${
                  idx === 2 ? "hidden sm:block" : ""
                } ${
                  col.active
                    ? "border-[#E66B50]/60 bg-[#E66B50]/14"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <p className="text-[8.5px] font-bold uppercase tracking-[0.06em] text-[#FAF7F1]/65 sm:text-[10px] sm:tracking-[0.08em]">
                  {col.stage}
                </p>
                <p className="font-display text-[9.5px] font-bold text-[#FAF7F1] sm:mt-1.5 sm:text-[11.5px]">
                  {col.pill}
                </p>
              </div>
            ))}
          </div>
        </div>
      );

    case "owner":
      return (
        <div className="mt-3 rounded-[16px] border border-[#DFD5C5] bg-[#FAF7F1] p-2.5 sm:mt-6 sm:rounded-[22px] sm:p-4">
          <div className="flex items-center justify-between border-b border-[#DFD5C5]/80 pb-2 sm:pb-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <LayoutDashboard
                className="h-3.5 w-3.5 text-[#E66B50] sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              <span className="font-display text-[10px] font-bold text-[#191817] sm:text-[12px]">
                <span className="sm:hidden">Controls</span>
                <span className="hidden sm:inline">Operations Control</span>
              </span>
            </div>
            <span className="hidden rounded-full bg-[#191817] px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF7F1] sm:inline-block">
              Owner View
            </span>
          </div>

          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:mt-3 sm:grid-cols-2 sm:gap-2">
            {[
              { label: "Storefront", state: "Open" },
              { label: "Menu", state: "Synced" },
              { label: "Order Flow", state: "Active" },
              { label: "Settings", state: "Ready" },
            ].map((item, idx) => (
              <div
                key={item.label}
                className={`items-center justify-between rounded-lg bg-[#EDE5D8]/75 px-2 py-1 sm:rounded-xl sm:px-3 sm:py-2 ${
                  idx >= 2 ? "hidden sm:flex" : "flex"
                }`}
              >
                <span className="text-[9.5px] font-medium text-[#5C544D] sm:text-[11px]">
                  {item.label}
                </span>
                <span className="text-[9.5px] font-bold text-[#191817] sm:text-[10.5px]">
                  {item.state}
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case "rider":
      return (
        <div className="mt-3 rounded-[16px] border border-[#DFD5C5] bg-[#191817] p-2.5 text-[#FAF7F1] sm:mt-6 sm:rounded-[22px] sm:p-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 sm:pb-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Bike className="h-3.5 w-3.5 text-[#F3B34F] sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="font-display text-[10px] font-bold sm:text-[12px]">
                Delivery Flow
              </span>
            </div>
            <span className="hidden rounded-full bg-[#E66B50] px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF7F1] sm:inline-block">
              Rider Queue
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-1 text-[9px] sm:mt-3.5 sm:gap-2 sm:text-[11px]">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#F3B34F] sm:h-2.5 sm:w-2.5" />
              <span className="font-medium text-[#FAF7F1]/90">Pickup</span>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-[#F3B34F] to-[#E66B50]" />
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#E66B50] sm:h-2.5 sm:w-2.5" />
              <span className="font-medium text-[#FAF7F1]/90">Route</span>
            </div>
            <div className="hidden h-px flex-1 bg-white/20 sm:block" />
            <div className="hidden items-center gap-1.5 sm:flex">
              <span className="h-2.5 w-2.5 rounded-full border border-white/40" />
              <span className="text-[#FAF7F1]/65">Delivered</span>
            </div>
          </div>
        </div>
      );
  }
}

export function ConnectedExperiences() {
  const [activeId, setActiveId] = useState<ExperienceItem["id"]>("customer");

  return (
    <SectionContainer id="solutions" className="py-10 sm:py-20 lg:py-24">
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50] sm:text-[12px]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>THE FOODBLIZ ECOSYSTEM</span>
            </p>
            <h2 className="mt-2 font-display text-[25px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#191817] sm:mt-2.5 sm:text-[40px] lg:text-[44px]">
              Four Connected Experiences. One Unified Restaurant System.
            </h2>
          </div>

          {/* Interactive Role Pill Switcher */}
          <div
            role="tablist"
            aria-label="Highlight FoodBliz experiences"
            className="grid shrink-0 grid-cols-2 gap-1 rounded-2xl border border-[#DFD5C5] bg-[#FAF7F1] p-1 sm:inline-flex sm:flex-wrap lg:flex-nowrap lg:rounded-full lg:p-1.5"
          >
            {CONNECTED_EXPERIENCES.map((exp) => {
              const selected = activeId === exp.id;
              return (
                <button
                  key={exp.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(exp.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-200 sm:rounded-full sm:px-3.5 sm:text-[12px] ${
                    selected
                      ? "bg-[#191817] text-[#FAF7F1] shadow-sm"
                      : "text-[#5C544D] hover:bg-[#EDE5D8] hover:text-[#191817]"
                  }`}
                >
                  {exp.title}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* 2x2 Connected Experience Grid preserved cleanly on Mobile and Desktop */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:gap-7">
        {CONNECTED_EXPERIENCES.map((exp, index) => {
          const isCharcoal = exp.accent === "charcoal";
          const isCream = exp.accent === "cream";
          const isHighlighted = activeId === exp.id;

          const surfaceClasses = isCharcoal
            ? "bg-[#191817] text-[#FAF7F1] border-[#2C2824]"
            : isCream
              ? "bg-[#EDE5D8] text-[#191817] border-[#DDD2C0]"
              : "bg-[#FAF7F1] text-[#191817] border-[#DFD5C5]";

          return (
            <Reveal key={exp.id} delayMs={index * 70}>
              <article
                onMouseEnter={() => setActiveId(exp.id)}
                onClick={() => setActiveId(exp.id)}
                className={`fb-hover-card flex h-full flex-col justify-between rounded-[20px] border p-3.5 transition-all sm:rounded-[32px] sm:p-8 ${surfaceClasses} ${
                  isHighlighted
                    ? "ring-2 ring-[#E66B50]/65 ring-offset-2 ring-offset-[#F5F0E7]"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[9px] font-bold uppercase tracking-[0.1em] sm:text-[11px] sm:tracking-[0.14em] ${
                        isCharcoal ? "text-[#F3B34F]" : "text-[#E66B50]"
                      }`}
                    >
                      {exp.eyebrow}
                    </span>
                    <span
                      className={`hidden rounded-full px-3 py-1 text-[10.5px] font-semibold sm:inline-block ${
                        isCharcoal
                          ? "bg-white/10 text-[#FAF7F1]"
                          : "bg-[#191817]/8 text-[#24211E]"
                      }`}
                    >
                      Connected Role
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-[15px] font-extrabold leading-tight tracking-[-0.02em] sm:mt-3 sm:text-[28px] sm:tracking-[-0.025em]">
                    {exp.title}
                  </h3>

                  <p
                    className={`mt-1.5 text-[11px] leading-[1.38] sm:mt-2.5 sm:text-[15px] sm:leading-relaxed ${
                      isCharcoal ? "text-[#FAF7F1]/80" : "text-[#5C544D]"
                    }`}
                  >
                    {exp.description}
                  </p>

                  <ul className="mt-4 hidden space-y-2 sm:block">
                    {exp.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className={`flex items-start gap-2.5 text-[13.5px] ${
                          isCharcoal ? "text-[#FAF7F1]/85" : "text-[#24211E]"
                        }`}
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isCharcoal ? "text-[#F3B34F]" : "text-[#E66B50]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <ExperiencePreview id={exp.id} />
              </article>
            </Reveal>
          );
        })}
      </div>
    </SectionContainer>
  );
}

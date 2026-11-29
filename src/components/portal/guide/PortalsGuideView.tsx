"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bike,
  Crown,
  ExternalLink,
  KeyRound,
  Maximize2,
  Monitor,
  RotateCcw,
  Smartphone,
  UtensilsCrossed,
} from "lucide-react";
import type {
  RestaurantAssetRow,
  RestaurantRow,
} from "@/lib/supabase/database.types";
import {
  matchPortalAssetUrls,
  PORTAL_DEMOS,
  type PortalRoleId,
} from "./guideData";

interface PortalsGuideViewProps {
  restaurant: RestaurantRow;
  assets: RestaurantAssetRow[];
  onBackToOverview: () => void;
}

const ROLE_ICON: Record<PortalRoleId, React.ComponentType<{ className?: string }>> = {
  kitchen: UtensilsCrossed,
  delivery: Bike,
  owner: Crown,
};

export function PortalsGuideView({
  restaurant,
  assets,
  onBackToOverview,
}: PortalsGuideViewProps) {
  const [activeRole, setActiveRole] = useState<PortalRoleId>("kitchen");
  const [viewportMode, setViewportMode] = useState<"auto" | "desktop" | "mobile">("auto");
  const [resetVersion, setResetVersion] = useState(0);
  const [shouldForceResetParam, setShouldForceResetParam] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const matchedUrls = useMemo(() => matchPortalAssetUrls(assets), [assets]);

  const activeDemo = useMemo(
    () => PORTAL_DEMOS.find((p) => p.id === activeRole) ?? PORTAL_DEMOS[0],
    [activeRole]
  );

  const effectiveViewport =
    viewportMode === "auto" ? activeDemo.defaultViewport : viewportMode;

  const brandQueryString = useMemo(() => {
    const qp = new URLSearchParams();
    qp.set("brand", restaurant.name.trim() || "FoodBliz Restaurant");
    if (restaurant.location?.trim()) {
      qp.set("city", restaurant.location.trim());
    }
    if (restaurant.restaurant_code?.trim()) {
      qp.set("code", restaurant.restaurant_code.trim());
    }
    return qp.toString();
  }, [restaurant.name, restaurant.location, restaurant.restaurant_code]);

  const fullscreenHref = useMemo(
    () => `${activeDemo.iframePath}?${brandQueryString}`,
    [activeDemo.iframePath, brandQueryString]
  );

  const iframeSrc = useMemo(() => {
    const resetParam = shouldForceResetParam ? "&reset_demo=1" : "";
    return `${activeDemo.iframePath}?${brandQueryString}${resetParam}&v=${resetVersion}`;
  }, [activeDemo.iframePath, brandQueryString, resetVersion, shouldForceResetParam]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const handleSelectRole = (role: PortalRoleId) => {
    setShouldForceResetParam(false);
    setActiveRole(role);
  };

  const handleResetDemo = () => {
    try {
      const keysToClear = [
        "quickbite_demo_seeded_v2",
        "quickbite_orders",
        "quickbite_riders",
        "quickbite_settings",
        "quickbite_categories",
        "quickbite_dishes",
        "quickbite_category_images",
        "quickbite_uploaded_images",
        "quickbite_acknowledged_alarms",
        "quickbite_payout_config",
        "quickbite_owner_km_rate",
      ];
      keysToClear.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // Ignore storage access restrictions
    }
    setShouldForceResetParam(true);
    setResetVersion((v) => v + 1);
    showToast("Demo portal data reset to fresh sample orders and riders.");
  };

  const activeLiveUrl =
    activeRole === "kitchen"
      ? matchedUrls.kitchenUrl
      : activeRole === "delivery"
      ? matchedUrls.deliveryUrl
      : matchedUrls.ownerUrl;

  const activeLiveLabel =
    activeRole === "kitchen"
      ? matchedUrls.kitchenLabel
      : activeRole === "delivery"
      ? matchedUrls.deliveryLabel
      : matchedUrls.ownerLabel;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-[26px] border border-[#DFD5C5] bg-[#FAF7F1] p-5 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={onBackToOverview}
            className="mb-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3 py-1.5 text-[12px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#E66B50]" />
            <span>Back to Overview</span>
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-[20px] font-extrabold text-[#191817]">
              Portals Guide
            </h2>
            <span className="rounded-full bg-[#EDE5D8] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#5C544D]">
              Live Interactive Preview
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[#5C544D]">
            Preview the exact{" "}
            <strong>Kitchen</strong>, <strong>Delivery</strong>, and{" "}
            <strong>Owner</strong> portals built by FoodBliz with interactive
            sample data for <strong>{restaurant.name}</strong>.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {activeLiveUrl && (
            <a
              href={activeLiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#191817] px-3.5 py-2 text-[12px] font-bold text-[#FAF7F1] transition hover:bg-[#2E2A27]"
            >
              <span>
                Open Your Live {activeLiveLabel ? activeLiveLabel : "Portal"}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-[#F3B34F]" />
            </a>
          )}
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3.5 py-2 text-[12px] font-bold text-[#191817] hover:bg-[#EDE5D8]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E66B50]" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* 3-Portal Switcher Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PORTAL_DEMOS.map((card) => {
          const Icon = ROLE_ICON[card.id];
          const active = activeRole === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleSelectRole(card.id)}
              className={`fb-hover-card flex cursor-pointer flex-col justify-between rounded-[22px] border p-4 text-left transition-all ${
                active
                  ? "border-[#191817] bg-[#191817] text-[#FAF7F1] shadow-md"
                  : "border-[#DFD5C5] bg-[#FAF7F1] text-[#191817] hover:bg-[#EDE5D8]/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    active
                      ? "bg-white/12 text-[#F3B34F]"
                      : "bg-[#EDE5D8] text-[#E66B50]"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                    active
                      ? "bg-[#E66B50] text-white"
                      : "bg-[#EDE5D8] text-[#5C544D]"
                  }`}
                >
                  {card.badge}
                </span>
              </div>
              <div className="mt-3">
                <h3 className="font-display text-[15px] font-extrabold">
                  {card.title}
                </h3>
                <p
                  className={`mt-1 text-[12px] leading-relaxed ${
                    active ? "text-white/75" : "text-[#5C544D]"
                  }`}
                >
                  {card.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Portal Viewport Frame */}
      <div className="overflow-hidden rounded-[26px] border border-[#DFD5C5] bg-[#FAF7F1] shadow-sm">
        {/* Compact Frame Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <span className="font-bold text-[#191817]">{activeDemo.title}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DFD5C5] bg-[#FAF7F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#5C544D]">
              <KeyRound className="h-3 w-3 text-[#E66B50]" />
              Demo Lock PIN: <strong className="text-[#191817]">{activeDemo.demoPin}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#DFD5C5] bg-[#FAF7F1] p-0.5">
              <button
                type="button"
                onClick={() => setViewportMode("desktop")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  effectiveViewport === "desktop"
                    ? "bg-[#191817] text-[#FAF7F1]"
                    : "text-[#5C544D] hover:text-[#191817]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode("mobile")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  effectiveViewport === "mobile"
                    ? "bg-[#191817] text-[#FAF7F1]"
                    : "text-[#5C544D] hover:text-[#191817]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile</span>
              </button>
            </div>

            <a
              href={fullscreenHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[#DFD5C5] bg-[#FAF7F1] px-3 py-1 text-[11px] font-bold text-[#191817] transition hover:bg-[#EDE5D8]"
            >
              <Maximize2 className="h-3 w-3 text-[#E66B50]" />
              <span>Full Screen</span>
            </a>
          </div>
        </div>

        {/* Exact Portal Iframe Container */}
        <div
          className={
            effectiveViewport === "mobile"
              ? "flex justify-center bg-[#EFE8DC] p-4 sm:p-6"
              : "w-full bg-[#F5F0E7]"
          }
        >
          <div
            className={
              effectiveViewport === "mobile"
                ? "w-full max-w-[412px] overflow-hidden rounded-[34px] border-[8px] border-[#191817] bg-[#F5F0E7] shadow-2xl"
                : "w-full overflow-hidden bg-[#F5F0E7]"
            }
          >
            <iframe
              key={`${activeDemo.id}-${resetVersion}`}
              src={iframeSrc}
              title={activeDemo.title}
              className="block w-full border-0 bg-[#F5F0E7]"
              style={{
                height: effectiveViewport === "mobile" ? "760px" : "800px",
              }}
              allow="clipboard-read; clipboard-write"
            />
          </div>
        </div>
      </div>

      {/* Floating Demo Action Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 max-w-sm rounded-2xl border border-[#F3B34F]/40 bg-[#191817] px-4 py-3 text-[12.5px] font-semibold text-[#FAF7F1] shadow-2xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

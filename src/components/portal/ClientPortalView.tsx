"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  QrCode,
  Search,
  Smartphone,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/components/AuthProvider";
import {
  ASSET_CATEGORIES,
  ASSET_CATEGORY_MAP,
  formatFileSize,
  isPreviewableImage,
  isPreviewablePdf,
  type AssetCategoryId,
} from "@/lib/portal/constants";
import type {
  ProfileRow,
  RestaurantAssetRow,
  RestaurantRow,
} from "@/lib/supabase/database.types";
import { AssetPreviewModal } from "./AssetPreviewModal";
import { PortalsGuideView } from "./guide/PortalsGuideView";

type PortalSectionId = "overview" | AssetCategoryId | "portals_guide";

interface ClientPortalViewProps {
  profile: ProfileRow;
  restaurants: RestaurantRow[];
  assets: RestaurantAssetRow[];
}

function getCategoryIcon(category: PortalSectionId) {
  switch (category) {
    case "overview":
      return LayoutDashboard;
    case "website_dashboard":
      return Globe;
    case "mobile_apps":
      return Smartphone;
    case "brand_assets":
      return ImageIcon;
    case "qr_codes":
      return QrCode;
    case "documents":
      return FileText;
    case "portals_guide":
      return Compass;
  }
}

export function ClientPortalView({
  profile,
  restaurants,
  assets,
}: ClientPortalViewProps) {
  const router = useRouter();
  const { signOut } = useAuth();

  const [selectedRestaurantId, setSelectedRestaurantId] = useState(
    restaurants[0]?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<PortalSectionId>("overview");
  const [search, setSearch] = useState("");
  const [previewAsset, setPreviewAsset] = useState<RestaurantAssetRow | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeRestaurant = useMemo(
    () =>
      restaurants.find((r) => r.id === selectedRestaurantId) ?? restaurants[0],
    [restaurants, selectedRestaurantId]
  );

  const restaurantAssets = useMemo(
    () =>
      assets.filter((a) => a.restaurant_id === activeRestaurant?.id),
    [assets, activeRestaurant?.id]
  );

  const visibleAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurantAssets.filter((asset) => {
      if (
        activeTab !== "overview" &&
        activeTab !== "portals_guide" &&
        asset.category !== activeTab
      ) {
        return false;
      }
      if (!q) return true;
      return (
        asset.name.toLowerCase().includes(q) ||
        (asset.description ?? "").toLowerCase().includes(q) ||
        (asset.asset_subtype ?? "").toLowerCase().includes(q)
      );
    });
  }, [restaurantAssets, activeTab, search]);

  const navItems: {
    id: PortalSectionId;
    label: string;
    count?: number | string;
  }[] = [
    { id: "overview", label: "Overview", count: restaurantAssets.length },
    ...ASSET_CATEGORIES.map((cat) => ({
      id: cat.id,
      label: cat.clientLabel,
      count: restaurantAssets.filter((a) => a.category === cat.id).length,
    })),
    { id: "portals_guide", label: "Portals Guide", count: 3 },
  ];

  const handleLogout = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  if (!activeRestaurant) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#24211E]">
      {/* Top Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[#DFD5C5] bg-[#FAF7F1]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/portal"
              aria-label="FoodBliz Client Portal"
              onClick={() => {
                setActiveTab("overview");
                setSearch("");
                setMobileMenuOpen(false);
              }}
            >
              <BrandMark />
            </Link>
            <span className="hidden rounded-full bg-[#EDE5D8] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C544D] sm:inline-block">
              Client Asset Portal
            </span>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {restaurants.length > 1 && (
              <select
                aria-label="Switch authorized restaurant"
                value={activeRestaurant.id}
                onChange={(e) => setSelectedRestaurantId(e.target.value)}
                className="rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3.5 py-1.5 text-[13px] font-semibold text-[#191817] focus:border-[#E66B50] focus:outline-none"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            )}

            <div className="flex items-center gap-2.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] py-1 pr-3.5 pl-1.5">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || profile.email}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#191817] text-[11px] font-bold text-[#FAF7F1]">
                  {(profile.full_name || profile.email)
                    .slice(0, 1)
                    .toUpperCase()}
                </span>
              )}
              <span className="max-w-[180px] truncate text-[12.5px] font-medium text-[#24211E]">
                {profile.email}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#FAF7F1] px-4 py-2 text-[13px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#E66B50]" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4.5 w-4.5" />
            ) : (
              <Menu className="h-4.5 w-4.5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#DFD5C5] bg-[#FAF7F1] px-4 py-4 md:hidden">
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = getCategoryIcon(item.id);
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-2.5 text-[14px] font-semibold ${
                      active
                        ? "bg-[#191817] text-[#FAF7F1]"
                        : "text-[#24211E] hover:bg-[#EDE5D8]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-[12px] opacity-75">
                      {item.count ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#DFD5C5] pt-4">
              <span className="truncate text-[12px] text-[#5C544D]">
                {profile.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#E66B50] px-4 py-2 text-[12.5px] font-semibold text-[#FAF7F1]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <div className="mx-auto max-w-[1260px] px-4 py-6 sm:px-8 sm:py-8">
        {/* Welcome Hero Card */}
        <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#191817] via-[#261E1A] to-[#8C3E2D] p-6 text-[#FAF7F1] shadow-[0_26px_54px_-24px_rgba(25,24,23,0.42)] sm:p-9">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/12 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#F3B34F]">
                  {activeRestaurant.restaurant_code}
                </span>
                {activeRestaurant.location && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11.5px] text-[#FAF7F1]/85">
                    <MapPin className="h-3 w-3 text-[#F3B34F]" />
                    <span>{activeRestaurant.location}</span>
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-[26px] font-extrabold tracking-[-0.03em] sm:text-[36px]">
                Welcome to FoodBliz, {activeRestaurant.name}.
              </h1>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#FAF7F1]/80 sm:text-[15px]">
                Access your dedicated websites, dashboards, mobile applications,
                brand creatives, QR codes, and project files in one private
                library.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/14 bg-white/8 px-4 py-3 backdrop-blur-sm">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#F3B34F]">
                  Read-Only Library
                </p>
                <p className="font-display text-[20px] font-extrabold">
                  {restaurantAssets.length}{" "}
                  <span className="text-[13px] font-medium text-[#FAF7F1]/80">
                    resource{restaurantAssets.length === 1 ? "" : "s"}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Workspace: Sidebar Navigation + Asset Grid */}
        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Desktop Navigation Rail */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 space-y-1.5 rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-3">
              {navItems.map((item) => {
                const Icon = getCategoryIcon(item.id);
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-3 text-[13.5px] font-semibold transition-all ${
                      active
                        ? "bg-[#191817] text-[#FAF7F1] shadow-sm"
                        : "text-[#5C544D] hover:bg-[#EDE5D8] hover:text-[#191817]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 ${active ? "text-[#F3B34F]" : "text-[#E66B50]"}`}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        active
                          ? "bg-white/15 text-[#FAF7F1]"
                          : "bg-[#EDE5D8] text-[#5C544D]"
                      }`}
                    >
                      {item.count ?? 0}
                    </span>
                  </button>
                );
              })}

              <div className="mt-3 border-t border-[#DFD5C5] pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-4 py-2.5 text-[13.5px] font-semibold text-[#5C544D] transition-colors hover:bg-[#EDE5D8] hover:text-[#191817]"
                >
                  <LogOut className="h-4 w-4 text-[#E66B50]" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Content Area */}
          <main className="space-y-6 lg:col-span-9">
            {activeTab === "portals_guide" ? (
              <PortalsGuideView
                restaurant={activeRestaurant}
                assets={restaurantAssets}
                onBackToOverview={() => {
                  setActiveTab("overview");
                  setSearch("");
                }}
              />
            ) : (
              <>
                {/* Overview Category Quick-Cards */}
                {activeTab === "overview" && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                    {ASSET_CATEGORIES.map((cat) => {
                      const Icon = getCategoryIcon(cat.id);
                      const count = restaurantAssets.filter(
                        (a) => a.category === cat.id
                      ).length;

                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveTab(cat.id)}
                          className="fb-hover-card flex cursor-pointer flex-col justify-between rounded-[22px] border border-[#DFD5C5] bg-[#FAF7F1] p-4 text-left"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDE5D8] text-[#E66B50]">
                            <Icon className="h-4.5 w-4.5" />
                          </div>
                          <div className="mt-3">
                            <p className="font-display text-[13.5px] font-bold text-[#191817]">
                              {cat.clientLabel}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#5C544D]">
                              {count} item{count === 1 ? "" : "s"}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Search & Section Heading */}
                <div className="flex flex-col justify-between gap-3 rounded-[24px] border border-[#DFD5C5] bg-[#FAF7F1] p-4 sm:flex-row sm:items-center">
                  <div>
                    {activeTab !== "overview" && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("overview");
                          setSearch("");
                        }}
                        className="mb-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3 py-1.5 text-[12px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 text-[#E66B50]" />
                        <span>Back to Overview</span>
                      </button>
                    )}
                    <h2 className="font-display text-[19px] font-extrabold text-[#191817]">
                      {activeTab === "overview"
                        ? "All Deliverables & Links"
                        : ASSET_CATEGORY_MAP[activeTab].clientLabel}
                    </h2>
                    <p className="text-[12.5px] text-[#5C544D]">
                      {activeTab === "overview"
                        ? "View, preview, open, or download your authorized restaurant resources."
                        : ASSET_CATEGORY_MAP[activeTab].description}
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#82786F]" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search your assets..."
                      className="w-full rounded-full border border-[#DFD5C5] bg-[#F5F0E7] py-2 pr-4 pl-10 text-[13px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Asset Cards Grid */}
                {visibleAssets.length === 0 ? (
                  <div className="rounded-[28px] border border-dashed border-[#DFD5C5] bg-[#FAF7F1] p-12 text-center">
                    <p className="font-display text-[17px] font-bold text-[#191817]">
                      No assets available in this section yet
                    </p>
                    <p className="mt-1.5 text-[13.5px] text-[#5C544D]">
                      When FoodBliz adds files or links to this category for{" "}
                      {activeRestaurant.name}, they will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {visibleAssets.map((asset) => {
                      const cat =
                        ASSET_CATEGORY_MAP[asset.category as AssetCategoryId];
                      const Icon = getCategoryIcon(
                        (asset.category as AssetCategoryId) || "documents"
                      );
                      const canPreview =
                        asset.source_type === "storage_file" &&
                        (isPreviewableImage(asset.mime_type, asset.file_name) ||
                          isPreviewablePdf(asset.mime_type, asset.file_name) ||
                          (asset.mime_type ?? "").startsWith("video/"));

                      return (
                        <article
                          key={asset.id}
                          className="fb-hover-card flex flex-col justify-between rounded-[26px] border border-[#DFD5C5] bg-[#FAF7F1] p-5"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EDE5D8] text-[#E66B50]">
                                <Icon className="h-5 w-5" />
                              </div>

                              <div className="flex flex-wrap justify-end gap-1.5">
                                <span className="rounded-full bg-[#EDE5D8] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#191817]">
                                  {cat?.clientLabel ?? asset.category}
                                </span>
                                {asset.asset_subtype && (
                                  <span className="rounded-full bg-[#E66B50]/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#C84F36]">
                                    {asset.asset_subtype}
                                  </span>
                                )}
                              </div>
                            </div>

                            <h3 className="mt-4 font-display text-[18px] font-extrabold tracking-[-0.015em] text-[#191817]">
                              {asset.name}
                            </h3>

                            {asset.description && (
                              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5C544D]">
                                {asset.description}
                              </p>
                            )}

                            <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#82786F]">
                              <span>
                                Added{" "}
                                {new Date(asset.created_at).toLocaleDateString()}
                              </span>
                              {asset.source_type === "storage_file" &&
                                asset.file_size_bytes && (
                                  <span>
                                    · {formatFileSize(asset.file_size_bytes)}
                                  </span>
                                )}
                              {asset.source_type === "external_url" && (
                                <span>· Direct Web Link</span>
                              )}
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#DFD5C5] pt-4">
                            {asset.source_type === "external_url" &&
                            asset.external_url ? (
                              <a
                                href={asset.external_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full bg-[#191817] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#2E2A27]"
                              >
                                <span>Open Link</span>
                                <ExternalLink className="h-3.5 w-3.5 text-[#F3B34F]" />
                              </a>
                            ) : (
                              <>
                                {canPreview && (
                                  <button
                                    type="button"
                                    onClick={() => setPreviewAsset(asset)}
                                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2 text-[13px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>Preview</span>
                                  </button>
                                )}
                                <a
                                  href={`/api/assets/${asset.id}/url?mode=download&redirect=1`}
                                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full bg-[#E66B50] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D]"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>Download</span>
                                </a>
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <AssetPreviewModal
        asset={previewAsset}
        onClose={() => setPreviewAsset(null)}
      />
    </div>
  );
}

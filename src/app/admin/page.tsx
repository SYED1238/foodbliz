import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  FolderKanban,
  PauseCircle,
  Plus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  ASSET_CATEGORIES,
  ASSET_CATEGORY_MAP,
  type AssetCategoryId,
} from "@/lib/portal/constants";

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [{ data: restaurants }, { data: assets }, { data: members }] =
    await Promise.all([
      supabase
        .from("restaurants")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("restaurant_assets")
        .select("*, restaurants(name, restaurant_code)")
        .order("created_at", { ascending: false }),
      supabase.from("restaurant_members").select("id, restaurant_id, is_active"),
    ]);

  const restaurantList = restaurants ?? [];
  const assetList = assets ?? [];
  const memberList = members ?? [];

  const totalRestaurants = restaurantList.length;
  const activeRestaurants = restaurantList.filter(
    (r) => r.status === "active"
  ).length;
  const inactiveRestaurants = totalRestaurants - activeRestaurants;
  const totalAssets = assetList.length;

  const stats = [
    {
      label: "Total Restaurants",
      value: totalRestaurants,
      icon: Building2,
      tone: "bg-[#191817] text-[#FAF7F1]",
    },
    {
      label: "Active Restaurants",
      value: activeRestaurants,
      icon: CheckCircle2,
      tone: "bg-[#FAF7F1] text-[#191817] border border-[#DFD5C5]",
    },
    {
      label: "Inactive Restaurants",
      value: inactiveRestaurants,
      icon: PauseCircle,
      tone: "bg-[#FAF7F1] text-[#191817] border border-[#DFD5C5]",
    },
    {
      label: "Total Assets Uploaded",
      value: totalAssets,
      icon: FolderKanban,
      tone: "bg-gradient-to-br from-[#F3B34F] to-[#E66B50] text-[#191817]",
    },
  ];

  const categoryCounts = ASSET_CATEGORIES.map((cat) => ({
    ...cat,
    count: assetList.filter((a) => a.category === cat.id).length,
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50]">
            FOODBLIZ SUPER ADMIN
          </p>
          <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817] sm:text-[34px]">
            Client Asset Portal Overview
          </h1>
          <p className="mt-1 text-[14.5px] text-[#5C544D]">
            Manage restaurant client records, authorized Google accounts, and
            private asset libraries.
          </p>
        </div>

        <Link
          href="/admin/restaurants/new"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#E66B50] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] shadow-[0_12px_24px_-12px_rgba(230,107,80,0.75)] transition-colors hover:bg-[#D4583D]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Restaurant</span>
        </Link>
      </div>

      {/* Live DB Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`rounded-[26px] p-6 shadow-[0_18px_40px_-26px_rgba(25,24,23,0.22)] ${stat.tone}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] opacity-80">
                  {stat.label}
                </p>
                <Icon className="h-5 w-5 opacity-80" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-[36px] font-extrabold leading-none tracking-[-0.03em]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Category Distribution */}
      <div className="rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
            Assets by Category
          </h2>
          <Link
            href="/admin/assets"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#E66B50] hover:underline"
          >
            <span>Manage All Assets</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categoryCounts.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-4"
            >
              <p className="text-[12px] font-bold text-[#191817]">{cat.label}</p>
              <p className="mt-2 font-display text-[24px] font-extrabold text-[#E66B50]">
                {cat.count}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Restaurants & Recent Assets */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
              Recent Restaurants
            </h2>
            <Link
              href="/admin/restaurants"
              className="text-[13px] font-semibold text-[#E66B50] hover:underline"
            >
              View All
            </Link>
          </div>

          {restaurantList.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#DFD5C5] bg-[#F5F0E7] p-6 text-center text-[13.5px] text-[#5C544D]">
              No restaurants added yet. Create your first client record to set
              up their private portal.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#DFD5C5]">
              {restaurantList.slice(0, 6).map((rest) => {
                const emailCount = memberList.filter(
                  (m) => m.restaurant_id === rest.id && m.is_active
                ).length;
                const restAssetCount = assetList.filter(
                  (a) => a.restaurant_id === rest.id
                ).length;

                return (
                  <Link
                    key={rest.id}
                    href={`/admin/restaurants/${rest.id}`}
                    className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-[#F5F0E7]/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-[15px] font-bold text-[#191817]">
                        {rest.name}
                      </p>
                      <p className="truncate text-[12px] text-[#5C544D]">
                        {rest.restaurant_code} · {rest.owner_name} ·{" "}
                        {emailCount} authorized email{emailCount === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-[12px] font-semibold text-[#5C544D]">
                        {restAssetCount} assets
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          rest.status === "active"
                            ? "bg-[#191817] text-[#FAF7F1]"
                            : "bg-[#EDE5D8] text-[#5C544D]"
                        }`}
                      >
                        {rest.status}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
              Recently Added Assets
            </h2>
            <Link
              href="/admin/assets"
              className="text-[13px] font-semibold text-[#E66B50] hover:underline"
            >
              Browse All
            </Link>
          </div>

          {assetList.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#DFD5C5] bg-[#F5F0E7] p-6 text-center text-[13.5px] text-[#5C544D]">
              No assets uploaded or linked yet. Open a restaurant record to add
              websites, APKs, brand assets, QR codes, or documents.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#DFD5C5]">
              {assetList.slice(0, 6).map((asset) => {
                const restMeta = asset.restaurants as {
                  name: string;
                  restaurant_code: string;
                } | null;
                const catName =
                  ASSET_CATEGORY_MAP[asset.category as AssetCategoryId]?.label ??
                  asset.category;

                return (
                  <Link
                    key={asset.id}
                    href={`/admin/restaurants/${asset.restaurant_id}`}
                    className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-[#F5F0E7]/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-[14.5px] font-bold text-[#191817]">
                        {asset.name}
                      </p>
                      <p className="truncate text-[12px] text-[#5C544D]">
                        {restMeta?.name ?? "Restaurant"} · {catName}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#EDE5D8] px-2.5 py-0.5 text-[11px] font-semibold text-[#24211E]">
                      {asset.source_type === "storage_file"
                        ? "Private File"
                        : "External Link"}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

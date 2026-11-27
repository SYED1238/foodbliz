"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  ExternalLink,
  Eye,
  FolderPlus,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import {
  ASSET_CATEGORIES,
  ASSET_CATEGORY_MAP,
  formatFileSize,
  isPreviewableImage,
  isPreviewablePdf,
  type AssetCategoryId,
} from "@/lib/portal/constants";
import type {
  RestaurantAssetRow,
  RestaurantRow,
} from "@/lib/supabase/database.types";
import { AssetPreviewModal } from "@/components/portal/AssetPreviewModal";
import { AssetFormModal } from "./AssetFormDrawer";

export function GlobalAssetsClient({
  initialAssets,
  restaurants,
}: {
  initialAssets: RestaurantAssetRow[];
  restaurants: Pick<RestaurantRow, "id" | "name" | "restaurant_code">[];
}) {
  const router = useRouter();
  const [assets, setAssets] = useState(initialAssets);
  const [search, setSearch] = useState("");
  const [restaurantFilter, setRestaurantFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | AssetCategoryId>(
    "all"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<RestaurantAssetRow | null>(
    null
  );
  const [previewAsset, setPreviewAsset] = useState<RestaurantAssetRow | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const restaurantMap = useMemo(() => {
    const map = new Map<
      string,
      Pick<RestaurantRow, "id" | "name" | "restaurant_code">
    >();
    for (const r of restaurants) map.set(r.id, r);
    return map;
  }, [restaurants]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((asset) => {
      if (restaurantFilter !== "all" && asset.restaurant_id !== restaurantFilter)
        return false;
      if (categoryFilter !== "all" && asset.category !== categoryFilter)
        return false;
      if (!q) return true;
      const restName = restaurantMap.get(asset.restaurant_id)?.name ?? "";
      return (
        asset.name.toLowerCase().includes(q) ||
        (asset.description ?? "").toLowerCase().includes(q) ||
        (asset.asset_subtype ?? "").toLowerCase().includes(q) ||
        restName.toLowerCase().includes(q)
      );
    });
  }, [assets, search, restaurantFilter, categoryFilter, restaurantMap]);

  const handleDelete = async (asset: RestaurantAssetRow) => {
    if (!window.confirm(`Delete "${asset.name}"?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/assets/${asset.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to delete asset.");
      return;
    }
    setAssets((prev) => prev.filter((item) => item.id !== asset.id));
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50]">
            ASSET MANAGEMENT
          </p>
          <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817]">
            All Restaurant Assets
          </h1>
          <p className="mt-1 text-[14px] text-[#5C544D]">
            Upload files to private Supabase Storage, manage website and app
            links, and organize client deliverables across restaurants.
          </p>
        </div>

        <button
          type="button"
          disabled={restaurants.length === 0}
          onClick={() => {
            setEditingAsset(null);
            setModalOpen(true);
          }}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#E66B50] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[#D4583D] disabled:opacity-50"
        >
          <FolderPlus className="h-4 w-4" />
          <span>Upload / Add Asset</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-[24px] border border-[#DFD5C5] bg-[#FAF7F1] p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#82786F]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search asset name, type, or restaurant..."
            className="w-full rounded-full border border-[#DFD5C5] bg-[#F5F0E7] py-2.5 pr-4 pl-10 text-[13.5px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <select
            aria-label="Filter by restaurant"
            value={restaurantFilter}
            onChange={(e) => setRestaurantFilter(e.target.value)}
            className="w-full rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[13.5px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
          >
            <option value="all">All Restaurants</option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.restaurant_code})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as "all" | AssetCategoryId)
            }
            className="w-full rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[13.5px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {ASSET_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#E66B50]/40 bg-[#E66B50]/12 px-4 py-3 text-[13.5px] text-[#A9351C]"
        >
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-[14px] text-[#5C544D]">
            {restaurants.length === 0
              ? "Add a restaurant first before uploading assets."
              : "No matching assets found."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[#DFD5C5] bg-[#EDE5D8]/65 text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C544D]">
                  <th className="px-5 py-3.5">Asset</th>
                  <th className="px-5 py-3.5">Restaurant</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Source / Size</th>
                  <th className="px-5 py-3.5">Uploaded</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD5C5]">
                {filtered.map((asset) => {
                  const rest = restaurantMap.get(asset.restaurant_id);
                  const cat =
                    ASSET_CATEGORY_MAP[asset.category as AssetCategoryId];
                  const canPreview =
                    asset.source_type === "storage_file" &&
                    (isPreviewableImage(asset.mime_type, asset.file_name) ||
                      isPreviewablePdf(asset.mime_type, asset.file_name) ||
                      (asset.mime_type ?? "").startsWith("video/"));

                  return (
                    <tr
                      key={asset.id}
                      className="transition-colors hover:bg-[#F5F0E7]/65"
                    >
                      <td className="px-5 py-4">
                        <p className="font-display text-[14.5px] font-bold text-[#191817]">
                          {asset.name}
                        </p>
                        {asset.asset_subtype && (
                          <p className="text-[12px] text-[#5C544D]">
                            {asset.asset_subtype}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {rest ? (
                          <Link
                            href={`/admin/restaurants/${rest.id}`}
                            className="font-semibold text-[#191817] hover:text-[#E66B50]"
                          >
                            {rest.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[#EDE5D8] px-2.5 py-1 text-[11px] font-semibold text-[#191817]">
                          {cat?.label ?? asset.category}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-[12.5px] text-[#5C544D]">
                        {asset.source_type === "external_url"
                          ? "External Link"
                          : `File · ${formatFileSize(asset.file_size_bytes)}`}
                      </td>

                      <td className="px-5 py-4 text-[12px] text-[#82786F]">
                        {new Date(asset.created_at).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {asset.source_type === "external_url" &&
                          asset.external_url ? (
                            <a
                              href={asset.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open external link"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#191817] text-[#FAF7F1] hover:bg-[#2E2A27]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <>
                              {canPreview && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewAsset(asset)}
                                  title="Preview"
                                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] hover:bg-[#EDE5D8]"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <a
                                href={`/api/assets/${asset.id}/url?mode=download&redirect=1`}
                                title="Download file"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#191817] text-[#FAF7F1] hover:bg-[#2E2A27]"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </a>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setEditingAsset(asset);
                              setModalOpen(true);
                            }}
                            title="Edit asset"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] hover:bg-[#EDE5D8]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(asset)}
                            title="Delete asset"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#B73E24] hover:bg-[#E66B50]/12"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AssetFormModal
        open={modalOpen}
        restaurants={restaurants}
        editingAsset={editingAsset}
        onClose={() => {
          setModalOpen(false);
          setEditingAsset(null);
        }}
        onSaved={(saved, isEdit) => {
          if (isEdit) {
            setAssets((prev) =>
              prev.map((item) => (item.id === saved.id ? saved : item))
            );
          } else {
            setAssets((prev) => [saved, ...prev]);
          }
          router.refresh();
        }}
      />

      <AssetPreviewModal
        asset={previewAsset}
        onClose={() => setPreviewAsset(null)}
      />
    </div>
  );
}

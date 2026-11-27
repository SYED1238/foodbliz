"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderPlus,
  KeyRound,
  Link2,
  Pencil,
  Plus,
  Power,
  ShieldCheck,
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
  RestaurantMemberRow,
  RestaurantRow,
} from "@/lib/supabase/database.types";
import { AssetPreviewModal } from "@/components/portal/AssetPreviewModal";
import { AssetFormModal } from "./AssetFormDrawer";

interface RestaurantDetailClientProps {
  initialRestaurant: RestaurantRow;
  initialMembers: RestaurantMemberRow[];
  initialAssets: RestaurantAssetRow[];
}

export function RestaurantDetailClient({
  initialRestaurant,
  initialMembers,
  initialAssets,
}: RestaurantDetailClientProps) {
  const router = useRouter();
  const [restaurant, setRestaurant] = useState(initialRestaurant);
  const [members, setMembers] = useState(initialMembers);
  const [assets, setAssets] = useState(initialAssets);

  const [activeTab, setActiveTab] = useState<"assets" | "access" | "details">(
    "assets"
  );
  const [categoryFilter, setCategoryFilter] = useState<"all" | AssetCategoryId>(
    "all"
  );

  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<RestaurantAssetRow | null>(
    null
  );
  const [previewAsset, setPreviewAsset] = useState<RestaurantAssetRow | null>(
    null
  );

  // Add Member state
  const [newEmail, setNewEmail] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [memberBusy, setMemberBusy] = useState(false);

  // Edit Restaurant Details state
  const [editName, setEditName] = useState(restaurant.name);
  const [editCode, setEditCode] = useState(restaurant.restaurant_code);
  const [editOwner, setEditOwner] = useState(restaurant.owner_name);
  const [editContact, setEditContact] = useState(
    restaurant.contact_number || ""
  );
  const [editLocation, setEditLocation] = useState(restaurant.location || "");
  const [editStatus, setEditStatus] = useState<"active" | "inactive">(
    restaurant.status === "inactive" ? "inactive" : "active"
  );
  const [editNotes, setEditNotes] = useState(restaurant.notes || "");
  const [savingDetails, setSavingDetails] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredAssets = useMemo(() => {
    if (categoryFilter === "all") return assets;
    return assets.filter((a) => a.category === categoryFilter);
  }, [assets, categoryFilter]);

  const handleToggleStatus = async () => {
    const nextStatus = restaurant.status === "active" ? "inactive" : "active";
    setError(null);
    const res = await fetch(`/api/admin/restaurants/${restaurant.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update restaurant status.");
      return;
    }
    setRestaurant(data.restaurant);
    setEditStatus(nextStatus);
    setFeedback(`Restaurant marked ${nextStatus}.`);
    router.refresh();
  };

  const handleDeleteRestaurant = async () => {
    if (
      !window.confirm(
        `Permanently delete "${restaurant.name}" and all its private files and member access?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/restaurants/${restaurant.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/admin/restaurants");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || "Failed to delete restaurant.");
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setMemberBusy(true);
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_id: restaurant.id,
          authorized_email: newEmail,
          member_name: newMemberName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add email.");
      setMembers((prev) => [...prev, data.member]);
      setNewEmail("");
      setNewMemberName("");
      setFeedback(`Authorized ${data.member.authorized_email}.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add email.");
    } finally {
      setMemberBusy(false);
    }
  };

  const handleToggleMember = async (member: RestaurantMemberRow) => {
    setError(null);
    const res = await fetch(`/api/admin/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !member.is_active }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update email status.");
      return;
    }
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? data.member : m))
    );
    router.refresh();
  };

  const handleDeleteMember = async (member: RestaurantMemberRow) => {
    if (!window.confirm(`Remove access for ${member.authorized_email}?`)) return;
    const res = await fetch(`/api/admin/members/${member.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      router.refresh();
    }
  };

  const handleDeleteAsset = async (asset: RestaurantAssetRow) => {
    if (!window.confirm(`Delete asset "${asset.name}"?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/assets/${asset.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to delete asset.");
      return;
    }
    setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    setFeedback(`Deleted "${asset.name}".`);
    router.refresh();
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDetails(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/restaurants/${restaurant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          restaurant_code: editCode,
          owner_name: editOwner,
          contact_number: editContact,
          location: editLocation,
          status: editStatus,
          notes: editNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");
      setRestaurant(data.restaurant);
      setFeedback("Restaurant details saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSavingDetails(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/restaurants"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5C544D] hover:text-[#E66B50]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Restaurants</span>
        </Link>

        {/* Top Summary Banner */}
        <div className="mt-3 flex flex-col justify-between gap-4 rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#EDE5D8] px-3 py-1 font-mono text-[11.5px] font-bold text-[#191817]">
                {restaurant.restaurant_code}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
                  restaurant.status === "active"
                    ? "bg-[#191817] text-[#FAF7F1]"
                    : "bg-[#E66B50]/18 text-[#A9351C]"
                }`}
              >
                {restaurant.status}
              </span>
            </div>
            <h1 className="mt-2 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817]">
              {restaurant.name}
            </h1>
            <p className="mt-1 text-[13.5px] text-[#5C544D]">
              Owner: <strong className="text-[#191817]">{restaurant.owner_name}</strong>
              {restaurant.contact_number ? ` · ${restaurant.contact_number}` : ""}
              {restaurant.location ? ` · ${restaurant.location}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingAsset(null);
                setAssetModalOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#E66B50] px-5 py-2.5 text-[13.5px] font-semibold text-[#FAF7F1] hover:bg-[#D4583D]"
            >
              <FolderPlus className="h-4 w-4" />
              <span>Add Asset</span>
            </button>

            <button
              type="button"
              onClick={handleToggleStatus}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[13px] font-semibold text-[#191817] hover:bg-[#EDE5D8]"
            >
              <Power className="h-3.5 w-3.5" />
              <span>
                {restaurant.status === "active" ? "Deactivate" : "Activate"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDeleteRestaurant}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[13px] font-semibold text-[#B73E24] hover:bg-[#E66B50]/12"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-[#DFD5C5] bg-[#EDE5D8] px-4 py-3 text-[13.5px] font-semibold text-[#191817]">
          {feedback}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#E66B50]/40 bg-[#E66B50]/12 px-4 py-3 text-[13.5px] font-medium text-[#A9351C]"
        >
          {error}
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "assets" as const, label: `Asset Library (${assets.length})` },
          {
            id: "access" as const,
            label: `Authorized Emails (${members.length})`,
          },
          { id: "details" as const, label: "Restaurant Details & Notes" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`cursor-pointer rounded-full px-5 py-2.5 text-[13.5px] font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-[#191817] text-[#FAF7F1]"
                : "border border-[#DFD5C5] bg-[#FAF7F1] text-[#5C544D] hover:text-[#191817]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ASSET LIBRARY */}
      {activeTab === "assets" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 rounded-[22px] border border-[#DFD5C5] bg-[#FAF7F1] p-3">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold ${
                categoryFilter === "all"
                  ? "bg-[#E66B50] text-[#FAF7F1]"
                  : "bg-[#F5F0E7] text-[#5C544D] hover:text-[#191817]"
              }`}
            >
              All ({assets.length})
            </button>
            {ASSET_CATEGORIES.map((cat) => {
              const count = assets.filter((a) => a.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold ${
                    categoryFilter === cat.id
                      ? "bg-[#E66B50] text-[#FAF7F1]"
                      : "bg-[#F5F0E7] text-[#5C544D] hover:text-[#191817]"
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          {filteredAssets.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-[#DFD5C5] bg-[#FAF7F1] p-12 text-center">
              <p className="font-display text-[17px] font-bold text-[#191817]">
                No assets in this view yet
              </p>
              <p className="mt-1.5 text-[14px] text-[#5C544D]">
                Upload files (APKs, logos, QR codes, PDFs, videos) or add website
                and Play Store links exclusively for {restaurant.name}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingAsset(null);
                  setAssetModalOpen(true);
                }}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#191817] px-5 py-2.5 text-[13.5px] font-semibold text-[#FAF7F1] hover:bg-[#2E2A27]"
              >
                <Plus className="h-4 w-4 text-[#F3B34F]" />
                <span>Add First Asset</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredAssets.map((asset) => {
                const cat =
                  ASSET_CATEGORY_MAP[asset.category as AssetCategoryId];
                const canPreview =
                  asset.source_type === "storage_file" &&
                  (isPreviewableImage(asset.mime_type, asset.file_name) ||
                    isPreviewablePdf(asset.mime_type, asset.file_name) ||
                    (asset.mime_type ?? "").startsWith("video/"));

                return (
                  <article
                    key={asset.id}
                    className="flex flex-col justify-between rounded-[24px] border border-[#DFD5C5] bg-[#FAF7F1] p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-[#EDE5D8] px-2.5 py-0.5 text-[11px] font-semibold text-[#191817]">
                            {cat?.label ?? asset.category}
                          </span>
                          {asset.asset_subtype && (
                            <span className="rounded-full bg-[#E66B50]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#C84F36]">
                              {asset.asset_subtype}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-[#82786F]">
                          {new Date(asset.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-[17px] font-bold text-[#191817]">
                        {asset.name}
                      </h3>

                      {asset.description && (
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#5C544D]">
                          {asset.description}
                        </p>
                      )}

                      <div className="mt-3 flex items-center gap-2 text-[12px] text-[#5C544D]">
                        {asset.source_type === "external_url" ? (
                          <>
                            <Link2 className="h-3.5 w-3.5 shrink-0 text-[#E66B50]" />
                            <span className="truncate">
                              {asset.external_url}
                            </span>
                          </>
                        ) : (
                          <>
                            <FileText className="h-3.5 w-3.5 shrink-0 text-[#E66B50]" />
                            <span className="truncate">
                              {asset.file_name} (
                              {formatFileSize(asset.file_size_bytes)})
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DFD5C5] pt-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {asset.source_type === "external_url" &&
                        asset.external_url ? (
                          <a
                            href={asset.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#191817] px-3.5 py-1.5 text-[12px] font-semibold text-[#FAF7F1] hover:bg-[#2E2A27]"
                          >
                            <span>Open Link</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <>
                            {canPreview && (
                              <button
                                type="button"
                                onClick={() => setPreviewAsset(asset)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3.5 py-1.5 text-[12px] font-semibold text-[#191817] hover:bg-[#EDE5D8]"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Preview</span>
                              </button>
                            )}
                            <a
                              href={`/api/assets/${asset.id}/url?mode=download&redirect=1`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#191817] px-3.5 py-1.5 text-[12px] font-semibold text-[#FAF7F1] hover:bg-[#2E2A27]"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download</span>
                            </a>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAsset(asset);
                            setAssetModalOpen(true);
                          }}
                          title="Edit asset"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] hover:bg-[#EDE5D8]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAsset(asset)}
                          title="Delete asset"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#B73E24] hover:bg-[#E66B50]/12"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AUTHORIZED GOOGLE EMAILS */}
      {activeTab === "access" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 lg:col-span-5">
            <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
              Authorize Google Account
            </h2>
            <p className="mt-1 text-[13px] text-[#5C544D]">
              Only listed active Google email addresses can access{" "}
              <strong>{restaurant.name}</strong>&apos;s client portal.
            </p>

            <form onSubmit={handleAddMember} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="member-email"
                  className="block text-[12px] font-semibold text-[#191817]"
                >
                  Google Email Address *
                </label>
                <input
                  id="member-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="client@gmail.com"
                  className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="member-name"
                  className="block text-[12px] font-semibold text-[#191817]"
                >
                  Person Name (Optional)
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Owner or Manager name"
                  className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={memberBusy}
                className="w-full cursor-pointer rounded-full bg-[#E66B50] px-5 py-2.5 text-[13.5px] font-semibold text-[#FAF7F1] hover:bg-[#D4583D] disabled:opacity-60"
              >
                {memberBusy ? "Authorizing..." : "Authorize Google Email"}
              </button>
            </form>
          </div>

          <div className="rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 lg:col-span-7">
            <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
              Authorized Accounts ({members.length})
            </h2>

            {members.length === 0 ? (
              <p className="mt-4 text-[13.5px] text-[#5C544D]">
                No Google emails authorized for this restaurant yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#DFD5C5]">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#E66B50]" />
                        <p className="truncate font-display text-[14.5px] font-bold text-[#191817]">
                          {m.authorized_email}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#5C544D]">
                        {m.member_name ? `${m.member_name} · ` : ""}
                        {m.user_id
                          ? "Google account linked"
                          : "Awaiting first Google sign-in"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          m.is_active
                            ? "bg-[#191817] text-[#FAF7F1]"
                            : "bg-[#E66B50]/15 text-[#A9351C]"
                        }`}
                      >
                        {m.is_active ? "Active" : "Revoked"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleMember(m)}
                        className="cursor-pointer rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3 py-1 text-[12px] font-semibold text-[#191817] hover:bg-[#EDE5D8]"
                      >
                        {m.is_active ? "Revoke" : "Restore"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(m)}
                        aria-label={`Remove ${m.authorized_email}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#B73E24] hover:bg-[#E66B50]/12"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: EDIT RESTAURANT DETAILS */}
      {activeTab === "details" && (
        <form
          onSubmit={handleSaveDetails}
          className="max-w-3xl space-y-5 rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 sm:p-8"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-[#E66B50]" />
            <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
              Edit Restaurant Profile
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-name"
                className="block text-[12px] font-semibold text-[#191817]"
              >
                Restaurant Name *
              </label>
              <input
                id="edit-name"
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-code"
                className="block text-[12px] font-semibold text-[#191817]"
              >
                Restaurant ID *
              </label>
              <input
                id="edit-code"
                type="text"
                required
                value={editCode}
                onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] uppercase text-[#191817] focus:border-[#E66B50] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-owner"
                className="block text-[12px] font-semibold text-[#191817]"
              >
                Owner Name *
              </label>
              <input
                id="edit-owner"
                type="text"
                required
                value={editOwner}
                onChange={(e) => setEditOwner(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-contact"
                className="block text-[12px] font-semibold text-[#191817]"
              >
                Contact Number
              </label>
              <input
                id="edit-contact"
                type="text"
                value={editContact}
                onChange={(e) => setEditContact(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-location"
                className="block text-[12px] font-semibold text-[#191817]"
              >
                Location
              </label>
              <input
                id="edit-location"
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-status"
                className="block text-[12px] font-semibold text-[#191817]"
              >
                Account Status
              </label>
              <select
                id="edit-status"
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(
                    e.target.value === "inactive" ? "inactive" : "active"
                  )
                }
                className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-notes"
              className="block text-[12px] font-semibold text-[#191817]"
            >
              Notes
            </label>
            <textarea
              id="edit-notes"
              rows={3}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingDetails}
            className="cursor-pointer rounded-full bg-[#191817] px-6 py-2.5 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[#2E2A27] disabled:opacity-60"
          >
            {savingDetails ? "Saving..." : "Save Restaurant Details"}
          </button>
        </form>
      )}

      <AssetFormModal
        open={assetModalOpen}
        restaurants={[
          {
            id: restaurant.id,
            name: restaurant.name,
            restaurant_code: restaurant.restaurant_code,
          },
        ]}
        fixedRestaurantId={restaurant.id}
        editingAsset={editingAsset}
        onClose={() => {
          setAssetModalOpen(false);
          setEditingAsset(null);
        }}
        onSaved={(saved, isEdit) => {
          if (isEdit) {
            setAssets((prev) =>
              prev.map((item) => (item.id === saved.id ? saved : item))
            );
            setFeedback(`Updated "${saved.name}".`);
          } else {
            setAssets((prev) => [saved, ...prev]);
            setFeedback(`Added "${saved.name}".`);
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

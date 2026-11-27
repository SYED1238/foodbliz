"use client";

import React, { useEffect, useState } from "react";
import { Link2, Loader2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ASSET_CATEGORIES,
  ASSET_CATEGORY_MAP,
  formatFileSize,
  type AssetCategoryId,
} from "@/lib/portal/constants";
import type {
  RestaurantAssetRow,
  RestaurantRow,
} from "@/lib/supabase/database.types";

interface AssetFormModalProps {
  open: boolean;
  restaurants: Pick<RestaurantRow, "id" | "name" | "restaurant_code">[];
  fixedRestaurantId?: string;
  editingAsset?: RestaurantAssetRow | null;
  onClose: () => void;
  onSaved: (asset: RestaurantAssetRow, isEdit: boolean) => void;
}

export function AssetFormModal(props: AssetFormModalProps) {
  if (!props.open) return null;
  const formKey = `${props.editingAsset?.id ?? "new"}-${props.fixedRestaurantId ?? "all"}`;
  return <AssetFormModalInner key={formKey} {...props} />;
}

function AssetFormModalInner({
  restaurants,
  fixedRestaurantId,
  editingAsset = null,
  onClose,
  onSaved,
}: AssetFormModalProps) {
  const isEdit = Boolean(editingAsset);
  const defaultCat =
    (editingAsset?.category as AssetCategoryId) || "website_dashboard";

  const [restaurantId, setRestaurantId] = useState(
    fixedRestaurantId || editingAsset?.restaurant_id || restaurants[0]?.id || ""
  );
  const [category, setCategory] = useState<AssetCategoryId>(defaultCat);
  const [assetSubtype, setAssetSubtype] = useState(
    editingAsset?.asset_subtype || ASSET_CATEGORY_MAP[defaultCat].subtypes[0]
  );
  const [name, setName] = useState(editingAsset?.name || "");
  const [description, setDescription] = useState(
    editingAsset?.description || ""
  );
  const [sourceType, setSourceType] = useState<"storage_file" | "external_url">(
    (editingAsset?.source_type as "storage_file" | "external_url") ||
      (defaultCat === "website_dashboard" ? "external_url" : "storage_file")
  );
  const [externalUrl, setExternalUrl] = useState(
    editingAsset?.external_url || ""
  );
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const currentSubtypes = ASSET_CATEGORY_MAP[category].subtypes;

  const handleCategoryChange = (nextCat: AssetCategoryId) => {
    setCategory(nextCat);
    setAssetSubtype(ASSET_CATEGORY_MAP[nextCat].subtypes[0]);
    if (!isEdit) {
      setSourceType(
        nextCat === "website_dashboard" ? "external_url" : "storage_file"
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusNote(null);

    if (!restaurantId) {
      setError("Please select a restaurant.");
      return;
    }
    if (!name.trim()) {
      setError("Asset name is required.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && editingAsset) {
        const res = await fetch(`/api/admin/assets/${editingAsset.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            category,
            asset_subtype: assetSubtype,
            description: description.trim() || null,
            ...(editingAsset.source_type === "external_url"
              ? { external_url: externalUrl.trim() }
              : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update asset.");
        onSaved(data.asset, true);
        onClose();
        return;
      }

      if (sourceType === "external_url") {
        const res = await fetch("/api/admin/assets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            restaurant_id: restaurantId,
            name: name.trim(),
            category,
            asset_subtype: assetSubtype,
            description: description.trim() || null,
            source_type: "external_url",
            external_url: externalUrl.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to save link.");
        onSaved(data.asset, false);
        onClose();
        return;
      }

      // Private Storage file upload via signed upload URL
      if (!file) {
        setError("Choose a file to upload.");
        setSubmitting(false);
        return;
      }

      setStatusNote("Preparing secure private upload...");
      const uploadUrlRes = await fetch("/api/admin/assets/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          category,
          file_name: file.name,
        }),
      });
      const uploadMeta = await uploadUrlRes.json();
      if (!uploadUrlRes.ok) {
        throw new Error(uploadMeta.error || "Failed to initiate upload.");
      }

      setStatusNote(`Uploading ${file.name} (${formatFileSize(file.size)})...`);
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from(uploadMeta.bucket)
        .uploadToSignedUrl(uploadMeta.path, uploadMeta.token, file, {
          contentType: file.type || "application/octet-stream",
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      setStatusNote("Recording asset metadata...");
      const saveRes = await fetch("/api/admin/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          name: name.trim(),
          category,
          asset_subtype: assetSubtype,
          description: description.trim() || null,
          source_type: "storage_file",
          storage_path: uploadMeta.path,
          file_name: file.name,
          mime_type: file.type || "application/octet-stream",
          file_size_bytes: file.size,
        }),
      });
      const savedData = await saveRes.json();
      if (!saveRes.ok) {
        throw new Error(savedData.error || "Failed to save uploaded asset.");
      }

      onSaved(savedData.asset, false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Asset save failed.");
      setStatusNote(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/65 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close asset form"
          className="absolute top-5 right-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] hover:bg-[#EDE5D8]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E66B50]">
          {isEdit ? "EDIT ASSET" : "ADD ASSET TO RESTAURANT"}
        </p>
        <h2
          id="asset-form-title"
          className="mt-1.5 font-display text-[24px] font-extrabold text-[#191817]"
        >
          {isEdit ? "Update Asset Details" : "Upload File or Add Resource Link"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {!fixedRestaurantId && !isEdit && (
            <div>
              <label
                htmlFor="asset-restaurant"
                className="block text-[12.5px] font-semibold text-[#191817]"
              >
                Restaurant *
              </label>
              <select
                id="asset-restaurant"
                value={restaurantId}
                onChange={(e) => setRestaurantId(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.restaurant_code})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="asset-category"
                className="block text-[12.5px] font-semibold text-[#191817]"
              >
                Category *
              </label>
              <select
                id="asset-category"
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as AssetCategoryId)
                }
                className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              >
                {ASSET_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="asset-subtype"
                className="block text-[12.5px] font-semibold text-[#191817]"
              >
                Asset Type
              </label>
              <select
                id="asset-subtype"
                value={assetSubtype}
                onChange={(e) => setAssetSubtype(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              >
                {currentSubtypes.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="asset-name"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Asset Name *
            </label>
            <input
              id="asset-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ordering Website, Customer APK v1.2, Official Logo"
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          {!isEdit && (
            <div>
              <span className="block text-[12.5px] font-semibold text-[#191817]">
                Asset Source
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] p-1">
                <button
                  type="button"
                  onClick={() => setSourceType("storage_file")}
                  className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors ${
                    sourceType === "storage_file"
                      ? "bg-[#191817] text-[#FAF7F1]"
                      : "text-[#5C544D] hover:text-[#191817]"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload File</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSourceType("external_url")}
                  className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors ${
                    sourceType === "external_url"
                      ? "bg-[#191817] text-[#FAF7F1]"
                      : "text-[#5C544D] hover:text-[#191817]"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>External Link</span>
                </button>
              </div>
            </div>
          )}

          {sourceType === "external_url" ? (
            <div>
              <label
                htmlFor="asset-url"
                className="block text-[12.5px] font-semibold text-[#191817]"
              >
                External URL *
              </label>
              <input
                id="asset-url"
                type="url"
                required
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
              />
            </div>
          ) : !isEdit ? (
            <div>
              <label
                htmlFor="asset-file"
                className="block text-[12.5px] font-semibold text-[#191817]"
              >
                File (Private Bucket · Max 100 MB) *
              </label>
              <input
                id="asset-file"
                type="file"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] ?? null;
                  setFile(chosen);
                  if (chosen && !name.trim()) {
                    setName(chosen.name.replace(/\.[^.]+$/, ""));
                  }
                }}
                className="mt-1.5 w-full rounded-2xl border border-dashed border-[#C9B9A2] bg-[#F5F0E7] px-4 py-3 text-[13px] text-[#191817] file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#191817] file:px-3.5 file:py-1.5 file:text-[12px] file:font-semibold file:text-[#FAF7F1]"
              />
              {file && (
                <p className="mt-1.5 text-[12px] text-[#5C544D]">
                  Selected: <strong>{file.name}</strong> (
                  {formatFileSize(file.size)})
                </p>
              )}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="asset-description"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Description
            </label>
            <textarea
              id="asset-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional instructions, version notes, or usage details..."
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          {statusNote && (
            <div className="flex items-center gap-2 rounded-2xl bg-[#EDE5D8] px-4 py-2.5 text-[13px] text-[#191817]">
              <Loader2 className="h-4 w-4 animate-spin text-[#E66B50]" />
              <span>{statusNote}</span>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#E66B50]/12 px-4 py-2.5 text-[13px] font-medium text-[#A9351C]"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#DFD5C5] pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="cursor-pointer rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-5 py-2.5 text-[13px] font-semibold text-[#191817] hover:bg-[#EDE5D8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-full bg-[#E66B50] px-6 py-2.5 text-[13.5px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D] disabled:opacity-60"
            >
              {submitting
                ? isEdit
                  ? "Saving..."
                  : "Uploading..."
                : isEdit
                  ? "Save Changes"
                  : "Save Asset"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

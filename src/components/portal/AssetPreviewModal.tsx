"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Download, ExternalLink, FileText, Loader2, X } from "lucide-react";
import {
  ASSET_CATEGORY_MAP,
  formatFileSize,
  isPreviewableImage,
  isPreviewablePdf,
  type AssetCategoryId,
} from "@/lib/portal/constants";
import type { RestaurantAssetRow } from "@/lib/supabase/database.types";

interface AssetPreviewModalProps {
  asset: RestaurantAssetRow | null;
  onClose: () => void;
}

export function AssetPreviewModal({ asset, onClose }: AssetPreviewModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!asset) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    let cancelled = false;
    const loadUrl = async () => {
      if (asset.source_type === "external_url") {
        setPreviewUrl(asset.external_url);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);
      setPreviewUrl(null);
      try {
        const res = await fetch(`/api/assets/${asset.id}/url?mode=preview`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Unable to load preview.");
        }
        if (!cancelled) {
          setPreviewUrl(data.url);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load preview.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadUrl();

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [asset, onClose]);

  if (!asset) return null;

  const isImage = isPreviewableImage(asset.mime_type, asset.file_name);
  const isPdf = isPreviewablePdf(asset.mime_type, asset.file_name);
  const isVideo = (asset.mime_type ?? "").toLowerCase().startsWith("video/");
  const categoryLabel =
    ASSET_CATEGORY_MAP[asset.category as AssetCategoryId]?.label ??
    asset.category;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] shadow-2xl">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-[#DFD5C5] px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-2 sm:hidden">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3 py-1.5 text-[12.5px] font-semibold text-[#191817] hover:bg-[#EDE5D8]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#E66B50]" />
                <span>Back</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#EDE5D8] px-2.5 py-0.5 text-[11px] font-semibold text-[#191817]">
                {categoryLabel}
              </span>
              {asset.asset_subtype && (
                <span className="rounded-full bg-[#E66B50]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#C84F36]">
                  {asset.asset_subtype}
                </span>
              )}
              {asset.file_size_bytes ? (
                <span className="text-[11.5px] text-[#82786F]">
                  {formatFileSize(asset.file_size_bytes)}
                </span>
              ) : null}
            </div>
            <h2
              id="asset-preview-title"
              className="mt-1.5 truncate font-display text-[20px] font-extrabold text-[#191817]"
            >
              {asset.name}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3.5 py-2 text-[13px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8] sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#E66B50]" />
              <span>Back</span>
            </button>
            {asset.source_type === "external_url" && asset.external_url ? (
              <a
                href={asset.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#191817] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#2E2A27] sm:flex-none"
              >
                <span>Open Link</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <a
                href={`/api/assets/${asset.id}/url?mode=download&redirect=1`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#E66B50] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D] sm:flex-none"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] hover:bg-[#EDE5D8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto bg-[#F5F0E7] p-5 sm:p-6">
          {loading ? (
            <div className="flex h-72 flex-col items-center justify-center gap-3 text-[#5C544D]">
              <Loader2 className="h-7 w-7 animate-spin text-[#E66B50]" />
              <p className="text-[14px]">Generating authorized preview URL...</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-[#E66B50]/40 bg-[#E66B50]/10 p-6 text-center text-[14px] text-[#A9351C]">
              {error}
            </div>
          ) : previewUrl && isImage ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-[#DFD5C5] bg-[#FAF7F1] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={asset.name}
                className="max-h-[62vh] w-auto rounded-xl object-contain"
              />
            </div>
          ) : previewUrl && isPdf ? (
            <iframe
              src={previewUrl}
              title={asset.name}
              className="h-[64vh] w-full rounded-2xl border border-[#DFD5C5] bg-white"
            />
          ) : previewUrl && isVideo ? (
            <video
              src={previewUrl}
              controls
              className="max-h-[62vh] w-full rounded-2xl border border-[#DFD5C5] bg-[#191817]"
            />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-[#DFD5C5] bg-[#FAF7F1] p-6 text-center">
              <FileText className="h-10 w-10 text-[#E66B50]" />
              <p className="font-display text-[16px] font-bold text-[#191817]">
                {asset.file_name || asset.name}
              </p>
              <p className="max-w-md text-[13.5px] text-[#5C544D]">
                Inline browser preview is available for images, PDFs, and videos.
                Use the Download button above to save this file safely.
              </p>
            </div>
          )}

          {asset.description && (
            <div className="mt-4 rounded-2xl border border-[#DFD5C5] bg-[#FAF7F1] px-4 py-3 text-[13.5px] text-[#5C544D]">
              {asset.description}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

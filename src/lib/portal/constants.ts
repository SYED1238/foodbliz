export const ASSET_BUCKET_NAME = "restaurant-assets";

export type AssetCategoryId =
  | "website_dashboard"
  | "mobile_apps"
  | "brand_assets"
  | "qr_codes"
  | "documents";

export interface AssetCategoryDefinition {
  id: AssetCategoryId;
  label: string;
  clientLabel: string;
  description: string;
  subtypes: string[];
}

export const ASSET_CATEGORIES: AssetCategoryDefinition[] = [
  {
    id: "website_dashboard",
    label: "Website & Dashboard",
    clientLabel: "My Websites",
    description:
      "Restaurant website, ordering storefront, owner dashboard, and kitchen dashboard URLs.",
    subtypes: [
      "Restaurant website",
      "Ordering website",
      "Owner dashboard",
      "Kitchen dashboard",
      "Other dashboard URL",
    ],
  },
  {
    id: "mobile_apps",
    label: "Mobile Applications",
    clientLabel: "My Applications",
    description:
      "Customer, kitchen, and rider Android APK packages and Google Play Store links.",
    subtypes: [
      "Customer application",
      "Kitchen application",
      "Rider application",
      "APK download link",
      "Google Play Store link",
    ],
  },
  {
    id: "brand_assets",
    label: "Brand Assets",
    clientLabel: "My Brand Assets",
    description:
      "Official logos, banners, posters, promotional creatives, menu photos, and brand graphics.",
    subtypes: [
      "Restaurant logo",
      "Banner",
      "Poster",
      "Promotional creative",
      "Menu image",
      "Brand-related graphic",
    ],
  },
  {
    id: "qr_codes",
    label: "QR Codes",
    clientLabel: "My QR Codes",
    description:
      "Ordering QR codes, app installation QRs, WhatsApp community QRs, and promo QRs.",
    subtypes: [
      "Restaurant ordering QR",
      "Application installation QR",
      "WhatsApp community QR",
      "Promotional QR code",
    ],
  },
  {
    id: "documents",
    label: "Documents & Files",
    clientLabel: "My Documents",
    description:
      "PDFs, reference images, walkthrough videos, and project delivery files.",
    subtypes: ["PDF document", "Image file", "Video file", "Project file"],
  },
];

export const ASSET_CATEGORY_MAP: Record<
  AssetCategoryId,
  AssetCategoryDefinition
> = ASSET_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AssetCategoryId, AssetCategoryDefinition>
);

export function isValidAssetCategory(value: string): value is AssetCategoryId {
  return value in ASSET_CATEGORY_MAP;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeStorageFileName(fileName: string): string {
  const cleaned = fileName
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned.slice(0, 120) || "asset-file";
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIdx = 0;
  while (size >= 1024 && unitIdx < units.length - 1) {
    size /= 1024;
    unitIdx += 1;
  }
  return `${size >= 10 || unitIdx === 0 ? size.toFixed(0) : size.toFixed(1)} ${units[unitIdx]}`;
}

export function isPreviewableImage(
  mimeType?: string | null,
  fileName?: string | null
): boolean {
  const mime = (mimeType ?? "").toLowerCase();
  if (mime.startsWith("image/") && !mime.includes("svg+xml")) {
    return true;
  }
  if (mime === "image/svg+xml") return true;
  const lowerName = (fileName ?? "").toLowerCase();
  return /\.(png|jpe?g|webp|gif|svg)$/.test(lowerName);
}

export function isPreviewablePdf(
  mimeType?: string | null,
  fileName?: string | null
): boolean {
  const mime = (mimeType ?? "").toLowerCase();
  if (mime === "application/pdf") return true;
  return (fileName ?? "").toLowerCase().endsWith(".pdf");
}

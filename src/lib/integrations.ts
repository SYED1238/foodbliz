/**
 * Isolated integration boundary for backend-dependent FoodBliz flows.
 *
 * Notice: No backend authentication, CRM webhook, or database persistence is
 * implemented in this frontend application. Connect real API handlers here
 * when deploying against production FoodBliz services.
 */

export type PortalKind = "owner" | "kitchen" | "rider";

export interface DemoInquiryPayload {
  restaurantName: string;
  contactName: string;
  email: string;
  focusArea: "full-ecosystem" | "ordering-website" | "kitchen-delivery";
  notes: string;
}

export interface DemoInquiryPreviewResult {
  mode: "frontend-presentation";
  formattedAt: string;
  payload: DemoInquiryPayload;
}

export interface PortalLookupPreviewResult {
  mode: "frontend-presentation";
  portal: PortalKind;
  partnerCode: string;
  message: string;
}

export function prepareDemoInquiryPreview(
  payload: DemoInquiryPayload
): DemoInquiryPreviewResult {
  return {
    mode: "frontend-presentation",
    formattedAt: new Date().toISOString(),
    payload: {
      ...payload,
      restaurantName: payload.restaurantName.trim(),
      contactName: payload.contactName.trim(),
      email: payload.email.trim(),
      notes: payload.notes.trim(),
    },
  };
}

export function preparePortalAccessPreview(
  portal: PortalKind,
  partnerCode: string
): PortalLookupPreviewResult {
  const normalizedCode = partnerCode.trim().toUpperCase();

  return {
    mode: "frontend-presentation",
    portal,
    partnerCode: normalizedCode,
    message: `Portal presentation validated for ${portal.toUpperCase()} (${normalizedCode}). Connect your FoodBliz authentication service in src/lib/integrations.ts to launch live sessions.`,
  };
}

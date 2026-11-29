import type { RestaurantAssetRow } from "@/lib/supabase/database.types";

export type PortalRoleId = "kitchen" | "delivery" | "owner";

export interface MatchedPortalUrls {
  kitchenUrl: string | null;
  kitchenLabel: string | null;
  deliveryUrl: string | null;
  deliveryLabel: string | null;
  ownerUrl: string | null;
  ownerLabel: string | null;
}

export interface PortalDemoDescriptor {
  id: PortalRoleId;
  title: string;
  subtitle: string;
  badge: string;
  iframePath: string;
  demoPin: string;
  defaultViewport: "desktop" | "mobile";
}

export const PORTAL_DEMOS: PortalDemoDescriptor[] = [
  {
    id: "kitchen",
    title: "Kitchen Admin Portal",
    subtitle: "Orders, sound alarm, thermal KOT, menu stock, rush mode, offers & delivery",
    badge: "5 Tabs",
    iframePath: "/portal-demos/admin.html",
    demoPin: "8899",
    defaultViewport: "desktop",
  },
  {
    id: "delivery",
    title: "Delivery Partner Portal",
    subtitle: "Bag seal claim, live Leaflet GPS map, doorstep UPI QR, waiting timer & payouts",
    badge: "4 Tabs",
    iframePath: "/portal-demos/delivery.html",
    demoPin: "2233",
    defaultViewport: "mobile",
  },
  {
    id: "owner",
    title: "Owner Executive Portal",
    subtitle: "Revenue analytics, COD cash drawer, KM payout models, fleet PINs & calendar",
    badge: "6 Tabs",
    iframePath: "/portal-demos/owner.html",
    demoPin: "9900",
    defaultViewport: "desktop",
  },
];

export function matchPortalAssetUrls(
  assets: RestaurantAssetRow[]
): MatchedPortalUrls {
  const linkAssets = assets.filter(
    (a) => a.source_type === "external_url" && Boolean(a.external_url)
  );

  const findMatch = (
    subtypes: string[],
    keywords: string[]
  ): RestaurantAssetRow | undefined => {
    const bySubtype = linkAssets.find((a) =>
      subtypes.some(
        (sub) => (a.asset_subtype ?? "").toLowerCase() === sub.toLowerCase()
      )
    );
    if (bySubtype) return bySubtype;

    return linkAssets.find((a) => {
      const haystack = `${a.name} ${a.asset_subtype ?? ""} ${a.external_url ?? ""}`.toLowerCase();
      return keywords.some((kw) => haystack.includes(kw));
    });
  };

  const kitchen = findMatch(
    ["Kitchen dashboard"],
    ["kitchen", "/admin", "admin portal"]
  );
  const delivery = findMatch(
    ["Delivery dashboard", "Rider dashboard"],
    ["delivery", "rider", "/delivery"]
  );
  const owner = findMatch(
    ["Owner dashboard"],
    ["owner", "/owner"]
  );

  return {
    kitchenUrl: kitchen?.external_url ?? null,
    kitchenLabel: kitchen?.name ?? null,
    deliveryUrl: delivery?.external_url ?? null,
    deliveryLabel: delivery?.name ?? null,
    ownerUrl: owner?.external_url ?? null,
    ownerLabel: owner?.name ?? null,
  };
}

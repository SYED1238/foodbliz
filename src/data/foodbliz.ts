export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ValueStripItem {
  id: string;
  title: string;
  subtitle: string;
  iconName: "storefront" | "sliders" | "workflow" | "users";
}

export interface ExperienceItem {
  id: "customer" | "kitchen" | "owner" | "rider";
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  accent: "ivory" | "charcoal" | "cream" | "amber";
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "#home" },
  { label: "Solutions", href: "#solutions" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About Us", href: "#about" },
];

export const VALUE_STRIP_ITEMS: ValueStripItem[] = [
  {
    id: "ordering-platform",
    title: "Your Own Ordering Platform",
    subtitle: "Branded web storefront",
    iconName: "storefront",
  },
  {
    id: "restaurant-control",
    title: "Complete Restaurant Control",
    subtitle: "Menus, hours & operations",
    iconName: "sliders",
  },
  {
    id: "kitchen-delivery",
    title: "Kitchen & Delivery Management",
    subtitle: "Coordinated order flow",
    iconName: "workflow",
  },
  {
    id: "direct-relationships",
    title: "Direct Customer Relationships",
    subtitle: "Guests order directly with you",
    iconName: "users",
  },
];

export const CONNECTED_EXPERIENCES: ExperienceItem[] = [
  {
    id: "customer",
    eyebrow: "01 · GUEST-FACING STOREFRONT",
    title: "Customer Experience",
    description:
      "Customers browse menus, explore dishes and place orders through the restaurant's own digital platform.",
    highlights: [
      "Restaurant-branded storefront & menu presentation",
      "Clean dish discovery & seamless direct ordering",
    ],
    accent: "ivory",
  },
  {
    id: "kitchen",
    eyebrow: "02 · BACK-OF-HOUSE SYNC",
    title: "Kitchen Portal",
    description:
      "Kitchen staff receive and manage incoming orders and coordinate preparation.",
    highlights: [
      "Organized live ticket queue for preparation teams",
      "Clear stage transitions from incoming to ready",
    ],
    accent: "charcoal",
  },
  {
    id: "owner",
    eyebrow: "03 · LEADERSHIP & OPERATIONS",
    title: "Owner Dashboard",
    description:
      "Restaurant owners manage their restaurant operations, settings and business activity.",
    highlights: [
      "Centralized control over restaurant configuration",
      "Unified visibility into active business activity",
    ],
    accent: "cream",
  },
  {
    id: "rider",
    eyebrow: "04 · LAST-MILE DISPATCH",
    title: "Rider Portal",
    description:
      "Delivery riders access their delivery workflow and assigned orders.",
    highlights: [
      "Dedicated delivery queue for assigned dispatches",
      "Coordinated handoff from kitchen pass to guest",
    ],
    accent: "amber",
  },
];

export const WHY_FOODBLIZ_POINTS: string[] = [
  "Greater brand ownership.",
  "Direct customer relationships.",
  "More control over operations.",
  "Your own digital ordering experience.",
  "Less dependence on marketplace platforms.",
];

export const HOW_IT_WORKS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Get Your Restaurant Onboarded.",
    description:
      "Set up your restaurant profile, operational preferences, and digital foundation with FoodBliz.",
  },
  {
    number: "02",
    title: "Launch Your Digital Storefront.",
    description:
      "Publish your dedicated restaurant-branded ordering website ready for your guests.",
  },
  {
    number: "03",
    title: "Receive & Manage Orders.",
    description:
      "Route every direct customer order cleanly into your Kitchen Portal and Owner Dashboard.",
  },
  {
    number: "04",
    title: "Prepare, Deliver & Grow.",
    description:
      "Coordinate kitchen preparation and delivery riders while building direct guest loyalty.",
  },
];

export const FOODBLIZ_WHATSAPP_NUMBER = "917676753683";
export const FOODBLIZ_WHATSAPP_URL =
  "https://wa.me/917676753683?text=Hi%20FoodBliz%2C%20I%20would%20like%20to%20book%20a%20demo%20and%20get%20started%20with%20my%20restaurant%20platform.";

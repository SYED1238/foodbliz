import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FoodBliz — Your Restaurant. Your Platform. Your Customers.",
  description:
    "Take control of your restaurant's digital future with FoodBliz. Launch your own restaurant-branded ordering website, kitchen management portal, owner dashboard, and delivery rider workflow.",
  keywords: [
    "FoodBliz",
    "restaurant ordering platform",
    "restaurant-owned digital ordering",
    "kitchen management portal",
    "restaurant owner dashboard",
    "delivery rider management",
    "restaurant SaaS",
  ],
  openGraph: {
    title: "FoodBliz — Your Restaurant. Your Platform. Your Customers.",
    description:
      "Establish your restaurant's own digital ordering and delivery ecosystem with FoodBliz.",
    type: "website",
    locale: "en_US",
    siteName: "FoodBliz",
  },
  twitter: {
    card: "summary_large_image",
    title: "FoodBliz — Your Restaurant. Your Platform. Your Customers.",
    description:
      "Launch your own ordering platform, manage operations and build direct relationships with your customers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-[#F5F0E7] text-[#24211E] selection:bg-[#E66B50] selection:text-[#FAF7F1]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

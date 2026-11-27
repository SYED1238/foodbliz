import React from "react";
import { FoodBlizLanding } from "@/components/FoodBlizLanding";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "FoodBliz",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "Restaurant technology platform enabling restaurants to launch their own digital ordering website, kitchen management portal, owner dashboard, and delivery rider workflow.",
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <FoodBlizLanding />
    </>
  );
}

"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { ValueStrip } from "./ValueStrip";
import { BentoGallery } from "./BentoGallery";
import { ConnectedExperiences } from "./ConnectedExperiences";
import { WhyFoodBliz } from "./WhyFoodBliz";
import { HowItWorks } from "./HowItWorks";
import { FinalCta } from "./FinalCta";
import { Footer } from "./Footer";
import { PortalAccessModal } from "./PortalAccessModal";

function AuthQueryListener({
  onTriggerLogin,
}: {
  onTriggerLogin: (errorMessage: string | null) => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const authError = searchParams.get("authError");
    const shouldOpenLogin = searchParams.get("login") === "1";

    if (authError || shouldOpenLogin) {
      const frame = requestAnimationFrame(() => {
        onTriggerLogin(authError);
        router.replace("/", { scroll: false });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [searchParams, router, onTriggerLogin]);

  return null;
}

export function FoodBlizLanding() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginInitialError, setLoginInitialError] = useState<string | null>(
    null
  );

  const handleOpenLogin = () => {
    setLoginInitialError(null);
    setLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#24211E]">
      <Suspense fallback={null}>
        <AuthQueryListener
          onTriggerLogin={(err) => {
            setLoginInitialError(err);
            setLoginOpen(true);
          }}
        />
      </Suspense>

      <Navbar onOpenLogin={handleOpenLogin} />

      <main>
        <HeroSection />
        <ValueStrip />
        <BentoGallery />
        <ConnectedExperiences />
        <WhyFoodBliz />
        <HowItWorks />
        <FinalCta />
      </main>

      <Footer onOpenLogin={handleOpenLogin} />

      <PortalAccessModal
        open={loginOpen}
        initialError={loginInitialError}
        onClose={() => {
          setLoginOpen(false);
          setLoginInitialError(null);
        }}
      />
    </div>
  );
}

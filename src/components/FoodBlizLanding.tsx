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
import { DemoRequestModal } from "./DemoRequestModal";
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
  const [demoOpen, setDemoOpen] = useState(false);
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

      <Navbar
        onOpenLogin={handleOpenLogin}
        onOpenDemo={() => setDemoOpen(true)}
      />

      <main>
        <HeroSection onOpenDemo={() => setDemoOpen(true)} />
        <ValueStrip />
        <BentoGallery onOpenDemo={() => setDemoOpen(true)} />
        <ConnectedExperiences />
        <WhyFoodBliz onOpenDemo={() => setDemoOpen(true)} />
        <HowItWorks />
        <FinalCta onOpenDemo={() => setDemoOpen(true)} />
      </main>

      <Footer
        onOpenDemo={() => setDemoOpen(true)}
        onOpenLogin={handleOpenLogin}
      />

      <DemoRequestModal open={demoOpen} onClose={() => setDemoOpen(false)} />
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

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight, LogOut } from "lucide-react";
import { FOODBLIZ_WHATSAPP_URL, NAV_LINKS } from "@/data/foodbliz";
import { BrandMark } from "./BrandMark";
import { useAuth } from "./AuthProvider";

interface NavbarProps {
  onOpenLogin: () => void;
}

export function Navbar({ onOpenLogin }: NavbarProps) {
  const { user, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ??
    (user?.user_metadata?.name as string | undefined) ??
    user?.email?.split("@")[0] ??
    "Account";
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-6 lg:px-8">
      <nav
        aria-label="Primary Navigation"
        className={`mx-auto flex max-w-[1260px] items-center justify-between rounded-full px-4 py-3 transition-all duration-300 sm:px-6 ${
          scrolled
            ? "border border-[#DFD5C5]/90 bg-[#FAF7F1]/92 shadow-[0_14px_34px_-18px_rgba(25,24,23,0.18)] backdrop-blur-md"
            : "border border-transparent bg-[#F5F0E7]/85 backdrop-blur-sm"
        }`}
      >
        {/* Left: Brand Identity */}
        <a
          href="#home"
          aria-label="FoodBliz Home"
          className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E66B50]"
        >
          <BrandMark />
        </a>

        {/* Center: Editorial Links */}
        <ul className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-[14px] font-medium tracking-[-0.01em] text-[#24211E]/85 transition-colors duration-200 hover:text-[#E66B50] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E66B50]"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right: Auth & Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                href="/account"
                className="inline-flex items-center gap-2 rounded-full border border-[#DFD5C5] bg-[#FAF7F1] py-1 pr-3.5 pl-1.5 text-[13px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#191817] text-[11px] font-bold text-[#FAF7F1]">
                    {displayName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#FAF7F1] text-[#24211E] transition-colors hover:bg-[#EDE5D8]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="cursor-pointer rounded-full px-4 py-2 text-[14px] font-medium text-[#24211E] transition-colors duration-200 hover:bg-[#EDE5D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191817]"
            >
              Login
            </button>
          )}

          <a
            href={FOODBLIZ_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#E66B50] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] shadow-[0_10px_22px_-10px_rgba(230,107,80,0.65)] transition-all duration-200 hover:bg-[#D4583D] hover:shadow-[0_14px_26px_-10px_rgba(230,107,80,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191817]"
          >
            <span>Get Started</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#FAF7F1] text-[#191817] transition-colors hover:bg-[#EDE5D8] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="mx-auto mt-2.5 max-w-[1260px] rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-5 shadow-[0_24px_48px_-18px_rgba(25,24,23,0.2)] lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={handleNavClick}
                  className="flex min-h-[44px] items-center justify-between rounded-2xl px-4 text-[15px] font-medium text-[#24211E] transition-colors hover:bg-[#EDE5D8]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#82786F]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#DFD5C5] pt-4 sm:flex-row">
            {user ? (
              <>
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[#DFD5C5] bg-[#EDE5D8]/60 px-5 text-[14px] font-semibold text-[#191817]"
                >
                  Account ({displayName})
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await signOut();
                  }}
                  className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#FAF7F1] px-5 text-[14px] font-semibold text-[#191817]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLogin();
                }}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#EDE5D8]/60 px-5 text-[14px] font-semibold text-[#191817] transition-colors hover:bg-[#EDE5D8]"
              >
                Login
              </button>
            )}
            <a
              href={FOODBLIZ_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full bg-[#E66B50] px-5 text-[14px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D]"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/components/AuthProvider";
import type { ProfileRow } from "@/lib/supabase/database.types";

interface AdminShellProps {
  profile: ProfileRow;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Restaurants", href: "/admin/restaurants", icon: Building2, exact: false },
  {
    label: "Add Restaurant",
    href: "/admin/restaurants/new",
    icon: PlusCircle,
    exact: true,
  },
  {
    label: "Asset Management",
    href: "/admin/assets",
    icon: FolderKanban,
    exact: false,
  },
  {
    label: "Access Management",
    href: "/admin/access",
    icon: KeyRound,
    exact: false,
  },
  { label: "Settings", href: "/admin/settings", icon: Settings, exact: true },
];

export function AdminShell({ profile, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isLinkActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    if (href === "/admin/restaurants" && pathname === "/admin/restaurants/new") {
      return false;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#191817] px-4 py-6 text-[#FAF7F1]">
      <div>
        <div className="flex items-center justify-between px-2">
          <Link href="/admin" onClick={() => setMobileNavOpen(false)}>
            <BrandMark variant="dark" />
          </Link>
          <span className="rounded-full bg-[#E66B50]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#F3B34F]">
            Admin
          </span>
        </div>

        <nav aria-label="Super Admin Navigation" className="mt-8 space-y-1.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14px] font-medium transition-all ${
                  active
                    ? "bg-[#E66B50] font-semibold text-[#FAF7F1] shadow-[0_10px_24px_-12px_rgba(230,107,80,0.8)]"
                    : "text-[#FAF7F1]/75 hover:bg-white/8 hover:text-[#FAF7F1]"
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3 px-2">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt={profile.full_name || profile.email}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full border border-white/15 object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E66B50] text-[13px] font-bold text-[#FAF7F1]">
              {(profile.full_name || profile.email).slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-bold text-[#FAF7F1]">
              {profile.full_name || "FoodBliz Admin"}
            </p>
            <p className="truncate text-[11px] text-[#FAF7F1]/60">
              {profile.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex min-h-[42px] w-full cursor-pointer items-center gap-3 rounded-2xl border border-white/12 bg-white/5 px-3.5 py-2 text-[13.5px] font-semibold text-[#FAF7F1]/85 transition-colors hover:bg-white/10 hover:text-[#FAF7F1]"
        >
          <LogOut className="h-4 w-4 text-[#F3B34F]" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#24211E] lg:flex">
      {/* Desktop Dark Charcoal Sidebar */}
      <aside className="hidden w-[270px] shrink-0 border-r border-[#2C2824] lg:sticky lg:top-0 lg:block lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Top Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#DFD5C5] bg-[#191817] px-4 py-3 text-[#FAF7F1] lg:hidden">
        <Link href="/admin">
          <BrandMark variant="dark" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-label={mobileNavOpen ? "Close sidebar" : "Open sidebar"}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-[#FAF7F1]"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#191817]/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="h-full w-[275px]"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Clean Light Workspace */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div className="mx-auto max-w-[1220px]">{children}</div>
      </main>
    </div>
  );
}

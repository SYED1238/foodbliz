import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

const PROTECTED_PREFIXES = ["/admin", "/portal", "/account", "/access-denied"];

function isAllowlistedAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const raw = process.env.FOODBLIZ_SUPER_ADMIN_EMAILS ?? "";
  const allowlist = raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(email.trim().toLowerCase());
}

export async function proxy(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const requiresAuth = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!user && requiresAuth) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/";
    loginUrl.searchParams.set("login", "1");
    return NextResponse.redirect(loginUrl);
  }

  if (
    user &&
    (pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/portal" ||
      pathname.startsWith("/portal/"))
  ) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .maybeSingle();

    const isSuperAdmin =
      (profile?.is_active !== false && profile?.role === "super_admin") ||
      (Boolean(user.email_confirmed_at) && isAllowlistedAdminEmail(user.email));

    if (profile && !profile.is_active) {
      const deniedUrl = request.nextUrl.clone();
      deniedUrl.pathname = "/access-denied";
      return NextResponse.redirect(deniedUrl);
    }

    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      if (!isSuperAdmin) {
        const deniedUrl = request.nextUrl.clone();
        deniedUrl.pathname = "/access-denied";
        return NextResponse.redirect(deniedUrl);
      }
    }

    if (pathname === "/portal" || pathname.startsWith("/portal/")) {
      if (isSuperAdmin) {
        const adminUrl = request.nextUrl.clone();
        adminUrl.pathname = "/admin";
        return NextResponse.redirect(adminUrl);
      }

      const { data: restaurants } = await supabase
        .from("restaurants")
        .select("id")
        .eq("status", "active")
        .limit(1);

      if (!restaurants || restaurants.length === 0) {
        const deniedUrl = request.nextUrl.clone();
        deniedUrl.pathname = "/access-denied";
        return NextResponse.redirect(deniedUrl);
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon\\.svg|images/|portal-demos/|api/health|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

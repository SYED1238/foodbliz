import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getPortalSessionContext } from "@/lib/portal/auth";

function sanitizeNextPath(rawNext: string | null): string | null {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return null;
  }
  return rawNext;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError =
    searchParams.get("error_description") ?? searchParams.get("error");
  const requestedNext = sanitizeNextPath(searchParams.get("next"));

  const buildRedirect = (path: string) => {
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const originUrl = new URL(origin);
    const targetHost = forwardedHost || originUrl.host;
    const isLocalHost =
      targetHost.startsWith("localhost") ||
      targetHost.startsWith("127.0.0.1") ||
      targetHost.startsWith("[::1]");

    if (forwardedHost && !isLocalHost) {
      const protocol = forwardedProto === "http" ? "http" : "https";
      return NextResponse.redirect(`${protocol}://${forwardedHost}${path}`);
    }

    const localOrigin = isLocalHost
      ? `http://${targetHost}`
      : origin;
    return NextResponse.redirect(`${localOrigin}${path}`);
  };

  if (oauthError) {
    return buildRedirect(`/?authError=${encodeURIComponent(oauthError)}`);
  }

  if (!isSupabaseConfigured()) {
    return buildRedirect(
      `/?authError=${encodeURIComponent(
        "Supabase authentication keys are not configured."
      )}`
    );
  }

  if (!code) {
    return buildRedirect(
      `/?authError=${encodeURIComponent(
        "Sign-in could not be completed. No authorization code was returned."
      )}`
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return buildRedirect(`/?authError=${encodeURIComponent(error.message)}`);
  }

  const session = await getPortalSessionContext();

  if (session.status === "super_admin") {
    if (requestedNext && requestedNext.startsWith("/admin")) {
      return buildRedirect(requestedNext);
    }
    return buildRedirect("/admin");
  }

  if (session.status === "client") {
    if (requestedNext && requestedNext.startsWith("/portal")) {
      return buildRedirect(requestedNext);
    }
    return buildRedirect("/portal");
  }

  if (session.status === "denied") {
    return buildRedirect("/access-denied");
  }

  return buildRedirect("/?login=1");
}

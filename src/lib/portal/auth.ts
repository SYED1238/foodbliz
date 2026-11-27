import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminSecretConfigured } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ProfileRow, RestaurantRow } from "@/lib/supabase/database.types";
import { normalizeEmail } from "./constants";

export function getSuperAdminEmailAllowlist(): string[] {
  const raw = process.env.FOODBLIZ_SUPER_ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((entry) => normalizeEmail(entry))
    .filter(Boolean);
}

export function isEmailInSuperAdminAllowlist(email: string | undefined): boolean {
  if (!email) return false;
  return getSuperAdminEmailAllowlist().includes(normalizeEmail(email));
}

export function isGoogleAuthenticatedUser(user: User): boolean {
  if (!user.email || !user.email_confirmed_at) {
    return false;
  }
  const provider = user.app_metadata?.provider;
  const providers = Array.isArray(user.app_metadata?.providers)
    ? user.app_metadata.providers
    : [];
  return provider === "google" || providers.includes("google");
}

export type PortalSessionContext =
  | { status: "unauthenticated" }
  | {
      status: "denied";
      reason: "google_required" | "account_inactive" | "not_authorized";
      email: string | null;
      user: User;
    }
  | {
      status: "super_admin";
      user: User;
      profile: ProfileRow;
    }
  | {
      status: "client";
      user: User;
      profile: ProfileRow;
      restaurants: RestaurantRow[];
    };

/**
 * Ensures authenticated user profile and restaurant_members links are synced
 * and promotes allowlisted FoodBliz Super Admin emails.
 */
export async function syncAuthenticatedUserOnServer(user: User): Promise<void> {
  if (!isAdminSecretConfigured() || !user.email || !user.email_confirmed_at) {
    return;
  }

  const normalizedEmail = normalizeEmail(user.email);
  const admin = createAdminClient();
  const isAllowlistedAdmin = isEmailInSuperAdminAllowlist(normalizedEmail);

  const { data: existingProfile } = await admin
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    null;
  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ?? null;

  if (!existingProfile) {
    await admin.from("profiles").insert({
      id: user.id,
      email: normalizedEmail,
      full_name: fullName,
      avatar_url: avatarUrl,
      role: isAllowlistedAdmin ? "super_admin" : "client",
    });
  } else if (isAllowlistedAdmin && existingProfile.role !== "super_admin") {
    await admin
      .from("profiles")
      .update({
        role: "super_admin",
        email: normalizedEmail,
        full_name: fullName,
        avatar_url: avatarUrl,
      })
      .eq("id", user.id);
  }

  // Link any pre-authorized restaurant memberships matching this verified email.
  await admin
    .from("restaurant_members")
    .update({ user_id: user.id })
    .eq("authorized_email", normalizedEmail)
    .is("user_id", null);
}

/**
 * Authoritative server-side session & role resolver.
 * Uses RLS-enforced queries with the user's Supabase JWT for restaurant access.
 */
export async function getPortalSessionContext(): Promise<PortalSessionContext> {
  if (typeof window !== "undefined") {
    throw new Error("getPortalSessionContext() must only run on the server.");
  }

  if (!isSupabaseConfigured()) {
    return { status: "unauthenticated" };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "unauthenticated" };
  }

  if (!isGoogleAuthenticatedUser(user)) {
    return {
      status: "denied",
      reason: "google_required",
      email: user.email ?? null,
      user,
    };
  }

  // Sync allowlisted super admin & member email links if needed
  await syncAuthenticatedUserOnServer(user);

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    return {
      status: "denied",
      reason: "not_authorized",
      email: user.email ?? null,
      user,
    };
  }

  if (!profile.is_active) {
    return {
      status: "denied",
      reason: "account_inactive",
      email: profile.email,
      user,
    };
  }

  if (profile.role === "super_admin") {
    return {
      status: "super_admin",
      user,
      profile,
    };
  }

  // Query active restaurants strictly via caller's RLS-enforced JWT session
  const { data: restaurants } = await supabase
    .from("restaurants")
    .select("*")
    .eq("status", "active")
    .order("name", { ascending: true });

  if (!restaurants || restaurants.length === 0) {
    return {
      status: "denied",
      reason: "not_authorized",
      email: profile.email,
      user,
    };
  }

  return {
    status: "client",
    user,
    profile,
    restaurants,
  };
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPortalSessionContext } from "./auth";

export async function requireSuperAdminApi() {
  const session = await getPortalSessionContext();

  if (session.status === "unauthenticated") {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (session.status !== "super_admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden: FoodBliz Super Admin access required." },
        { status: 403 }
      ),
    };
  }

  const supabase = await createClient();
  return {
    supabase,
    user: session.user,
    profile: session.profile,
  };
}

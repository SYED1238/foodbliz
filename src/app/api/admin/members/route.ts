import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/portal/api-auth";
import { isValidEmail, normalizeEmail } from "@/lib/portal/constants";

export async function POST(request: Request) {
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const restaurantId =
    typeof body.restaurant_id === "string" ? body.restaurant_id.trim() : "";
  const rawEmail =
    typeof body.authorized_email === "string" ? body.authorized_email : "";
  const authorizedEmail = normalizeEmail(rawEmail);
  const memberName =
    typeof body.member_name === "string" ? body.member_name.trim() || null : null;

  if (!restaurantId) {
    return NextResponse.json(
      { error: "restaurant_id is required." },
      { status: 400 }
    );
  }

  if (!isValidEmail(authorizedEmail)) {
    return NextResponse.json(
      { error: "Provide a valid authorized Google email address." },
      { status: 400 }
    );
  }

  const { data: member, error } = await auth.supabase
    .from("restaurant_members")
    .insert({
      restaurant_id: restaurantId,
      authorized_email: authorizedEmail,
      member_name: memberName,
      is_active: true,
    })
    .select("*")
    .single();

  if (error) {
    const isConflict = error.code === "23505";
    return NextResponse.json(
      {
        error: isConflict
          ? `${authorizedEmail} is already authorized for this restaurant.`
          : error.message,
      },
      { status: isConflict ? 409 : 400 }
    );
  }

  return NextResponse.json({ member }, { status: 201 });
}

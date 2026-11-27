import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/portal/api-auth";
import { isValidEmail, normalizeEmail } from "@/lib/portal/constants";

export async function GET() {
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { data: restaurants, error } = await auth.supabase
    .from("restaurants")
    .select(
      `
      *,
      restaurant_members ( id, authorized_email, member_name, is_active, user_id ),
      restaurant_assets ( id )
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ restaurants });
}

export async function POST(request: Request) {
  const auth = await requireSuperAdminApi();
  if ("errorResponse" in auth) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const restaurantCode =
    typeof body.restaurant_code === "string"
      ? body.restaurant_code.trim().toUpperCase()
      : "";
  const ownerName =
    typeof body.owner_name === "string" ? body.owner_name.trim() : "";
  const contactNumber =
    typeof body.contact_number === "string"
      ? body.contact_number.trim() || null
      : null;
  const location =
    typeof body.location === "string" ? body.location.trim() || null : null;
  const notes = typeof body.notes === "string" ? body.notes.trim() || null : null;
  const status = body.status === "inactive" ? "inactive" : "active";

  const rawEmails = Array.isArray(body.authorized_emails)
    ? body.authorized_emails
    : typeof body.authorized_emails === "string"
      ? body.authorized_emails.split(/[\n,;]+/)
      : [];

  const uniqueEmails = Array.from(
    new Set(
      rawEmails
        .map((item) => (typeof item === "string" ? normalizeEmail(item) : ""))
        .filter(Boolean)
    )
  );

  if (name.length < 2 || restaurantCode.length < 2 || ownerName.length < 2) {
    return NextResponse.json(
      {
        error:
          "Restaurant name, Restaurant ID, and owner name are required (at least 2 characters each).",
      },
      { status: 400 }
    );
  }

  for (const email of uniqueEmails) {
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: `Invalid Google email address: ${email}` },
        { status: 400 }
      );
    }
  }

  const { data: restaurant, error: insertError } = await auth.supabase
    .from("restaurants")
    .insert({
      name,
      restaurant_code: restaurantCode,
      owner_name: ownerName,
      contact_number: contactNumber,
      location,
      status,
      notes,
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (insertError) {
    const isConflict = insertError.code === "23505";
    return NextResponse.json(
      {
        error: isConflict
          ? `Restaurant ID "${restaurantCode}" already exists.`
          : insertError.message,
      },
      { status: isConflict ? 409 : 400 }
    );
  }

  if (uniqueEmails.length > 0) {
    const memberRows = uniqueEmails.map((email) => ({
      restaurant_id: restaurant.id,
      authorized_email: email,
      member_name: ownerName,
      is_active: true,
    }));

    const { error: memberError } = await auth.supabase
      .from("restaurant_members")
      .insert(memberRows);

    if (memberError) {
      return NextResponse.json(
        {
          error: `Restaurant created, but authorizing emails failed: ${memberError.message}`,
          restaurant,
        },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ restaurant }, { status: 201 });
}

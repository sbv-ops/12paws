import { NextRequest, NextResponse } from "next/server";
import { getTractiveToken } from "@/lib/tractive";
import { cookies } from "next/headers";

// Tractive uses email+password auth (no OAuth redirect flow)
// POST /api/tractive/auth with { email, password }
export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  try {
    const tokens = await getTractiveToken(email, password);
    const cookieStore = await cookies();
    cookieStore.set("tractive_access_token", tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    cookieStore.set("tractive_user_id", tokens.user_id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Tractive auth error:", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 401 });
  }
}

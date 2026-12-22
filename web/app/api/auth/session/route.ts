import { NextResponse } from "next/server";
import {
  getServerAdminSession,
  revokeAllSessionsForEmail,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    expiresAt: new Date(session.expiresAt).toISOString(),
  });
}

export async function DELETE() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const revoked = revokeAllSessionsForEmail(session.email);
  const response = NextResponse.json({ ok: true, revoked });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

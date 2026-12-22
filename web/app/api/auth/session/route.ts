import { NextResponse } from "next/server";
import {
  getServerSession,
  revokeAllSessionsForEmail,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    userId: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
    expiresAt: new Date(session.expiresAt).toISOString(),
  });
}

export async function DELETE() {
  const session = await getServerSession();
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

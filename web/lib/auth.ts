import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "biazini_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (isProduction()) {
    throw new Error("AUTH_SECRET must be set (min 32 chars) in production.");
  }
  return "dev-only-biazini-session-secret-change-in-prod";
}

export function getAdminCredentials(): { email: string; password: string } {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (email && password) {
    return { email, password };
  }
  if (isProduction()) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in production.");
  }
  return {
    email: email || "admin@biaziniveiculos.com.br",
    password: password || "biazini2026",
  };
}

function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Verifies admin email and password using constant-time SHA-256 digest comparison.
 */
export function verifyAdminCredentials(email: string, password: string): { email: string } | null {
  const expected = getAdminCredentials();
  const emailOk = timingSafeEqualString(
    email.trim().toLowerCase(),
    expected.email.trim().toLowerCase()
  );
  const passwordOk = timingSafeEqualString(password, expected.password);

  if (!emailOk || !passwordOk) {
    return null;
  }
  return { email: expected.email };
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(payloadBase64)
    .digest("base64url");
}

export function createSessionToken(email: string): string {
  const payload = {
    email,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signPayload(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadBase64, providedSig] = parts;
  const expectedSig = signPayload(payloadBase64);

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadBase64, "base64url").toString("utf-8")) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export async function getServerAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

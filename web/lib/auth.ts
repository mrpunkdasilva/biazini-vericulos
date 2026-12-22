import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "biazini_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const SESSIONS_FILE_PATH = path.join(process.cwd(), "data", "sessions.json");

interface StoredSession {
  idHash: string;
  email: string;
  createdAt: number;
  expiresAt: number;
  lastSeenAt: number;
  userAgent?: string;
}

export interface AdminSession {
  email: string;
  expiresAt: number;
}

let memorySessions: StoredSession[] | null = null;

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

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function readSessions(): StoredSession[] {
  const now = Date.now();
  if (memorySessions) {
    return memorySessions.filter((s) => s.expiresAt > now);
  }

  try {
    if (fs.existsSync(SESSIONS_FILE_PATH)) {
      const raw = fs.readFileSync(SESSIONS_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as StoredSession[];
      const active = parsed.filter((s) => s.expiresAt > now);
      memorySessions = active;
      return active;
    }
  } catch {
    // Fallback to in-memory sessions in read-only environments
  }

  memorySessions = [];
  return [];
}

function writeSessions(sessions: StoredSession[]): void {
  const now = Date.now();
  const active = sessions.filter((s) => s.expiresAt > now);
  memorySessions = active;
  try {
    fs.mkdirSync(path.dirname(SESSIONS_FILE_PATH), { recursive: true });
    fs.writeFileSync(SESSIONS_FILE_PATH, JSON.stringify(active, null, 2), {
      encoding: "utf-8",
      mode: 0o600,
    });
  } catch {
    // Keep in-memory store active if filesystem is read-only
  }
}

export function resetSessionsForTests(): void {
  memorySessions = null;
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

function parseAndVerifyToken(token: string | undefined): {
  jti: string;
  email: string;
  exp: number;
} | null {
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
      jti?: string;
      email?: string;
      exp?: number;
    };
    if (!parsed.jti || !parsed.email || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { jti: parsed.jti, email: parsed.email, exp: parsed.exp };
  } catch {
    return null;
  }
}

/**
 * Creates a signed session token and stores only the SHA-256 hash of its ID server-side.
 */
export function createSessionToken(email: string, userAgent?: string): string {
  const now = Date.now();
  const jti = crypto.randomBytes(32).toString("hex");
  const expiresAt = now + SESSION_TTL_MS;

  const sessions = readSessions();
  sessions.push({
    idHash: sha256Hex(jti),
    email,
    createdAt: now,
    expiresAt,
    lastSeenAt: now,
    userAgent: userAgent ? userAgent.slice(0, 120) : undefined,
  });
  writeSessions(sessions);

  const payloadBase64 = Buffer.from(JSON.stringify({ jti, email, exp: expiresAt })).toString(
    "base64url"
  );
  const signature = signPayload(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

/**
 * Verifies both HMAC signature/expiry and active server-side session state.
 */
export function verifySessionToken(token: string | undefined): AdminSession | null {
  const parsed = parseAndVerifyToken(token);
  if (!parsed) return null;

  const idHash = sha256Hex(parsed.jti);
  const sessions = readSessions();
  const match = sessions.find((s) => s.idHash === idHash && s.email === parsed.email);
  if (!match) {
    return null;
  }

  return { email: parsed.email, expiresAt: match.expiresAt };
}

/**
 * Revokes a single session on the server by removing its hash.
 */
export function revokeSessionToken(token: string | undefined): boolean {
  const parsed = parseAndVerifyToken(token);
  if (!parsed) return false;

  const idHash = sha256Hex(parsed.jti);
  const sessions = readSessions();
  const filtered = sessions.filter((s) => s.idHash !== idHash);
  if (filtered.length === sessions.length) return false;
  writeSessions(filtered);
  return true;
}

/**
 * Revokes all active sessions belonging to an admin email.
 */
export function revokeAllSessionsForEmail(email: string): number {
  const target = email.trim().toLowerCase();
  const sessions = readSessions();
  const filtered = sessions.filter((s) => s.email.toLowerCase() !== target);
  const removedCount = sessions.length - filtered.length;
  writeSessions(filtered);
  return removedCount;
}

export async function getServerAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

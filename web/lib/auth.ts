import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import type { UserRole } from "@/lib/types";
import { findUserByEmail, verifyPasswordHash } from "@/lib/users";

export const SESSION_COOKIE_NAME = "biazini_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSessionsFilePath(): string {
  return path.join(
    process.env.BIAZINI_DATA_DIR || path.join(process.cwd(), "data"),
    "sessions.json"
  );
}

interface StoredSession {
  idHash: string;
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: number;
  expiresAt: number;
  lastSeenAt: number;
  userAgent?: string;
}

export interface UserSession {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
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
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (email && password) {
    return { email, password };
  }
  throw new Error(
    "ADMIN_EMAIL and ADMIN_PASSWORD must be configured (run `npm run seed` for local setup)."
  );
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
  const sessionsFilePath = getSessionsFilePath();
  try {
    if (fs.existsSync(sessionsFilePath)) {
      const raw = fs.readFileSync(sessionsFilePath, "utf-8");
      const parsed = JSON.parse(raw) as StoredSession[];
      const active = parsed.filter((s) => s.expiresAt > now);
      memorySessions = active;
      return active;
    }
    memorySessions = [];
    return [];
  } catch {
    // Fallback to in-memory sessions in read-only environments
    return (memorySessions ?? []).filter((s) => s.expiresAt > now);
  }
}

function writeSessions(sessions: StoredSession[]): void {
  const now = Date.now();
  const active = sessions.filter((s) => s.expiresAt > now);
  memorySessions = active;
  const sessionsFilePath = getSessionsFilePath();
  try {
    fs.mkdirSync(path.dirname(sessionsFilePath), { recursive: true });
    fs.writeFileSync(sessionsFilePath, JSON.stringify(active, null, 2), {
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
 * Verifies user credentials against both the `users.json` store (admin & vendedor)
 * and the root env-configured admin credentials as fallback.
 */
export function verifyUserCredentials(
  email: string,
  password: string
): { userId: string; name: string; email: string; role: UserRole } | null {
  const normalized = email.trim().toLowerCase();

  // 1. Check multi-user store first (supports admin & vendedor)
  const stored = findUserByEmail(normalized);
  if (stored) {
    if (!stored.active) return null;
    if (!verifyPasswordHash(password, stored.passwordHash)) return null;
    return {
      userId: stored.id,
      name: stored.name,
      email: stored.email,
      role: stored.role,
    };
  }

  // 2. Fallback to env-configured root admin if not yet mirrored in users.json
  try {
    const expected = getAdminCredentials();
    const emailOk = timingSafeEqualString(normalized, expected.email.trim().toLowerCase());
    const passwordOk = timingSafeEqualString(password, expected.password);
    if (emailOk && passwordOk) {
      return {
        userId: "root-admin",
        name: "Administrador",
        email: expected.email.trim().toLowerCase(),
        role: "admin",
      };
    }
  } catch {
    // Env credentials not configured
  }

  return null;
}

/**
 * Backwards-compatible alias for root admin credential checks.
 */
export function verifyAdminCredentials(
  email: string,
  password: string
): { email: string } | null {
  const verified = verifyUserCredentials(email, password);
  if (!verified || verified.role !== "admin") return null;
  return { email: verified.email };
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(payloadBase64)
    .digest("base64url");
}

function parseAndVerifyToken(token: string | undefined): {
  jti: string;
  userId: string;
  name: string;
  email: string;
  role: UserRole;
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
      userId?: string;
      name?: string;
      email?: string;
      role?: UserRole;
      exp?: number;
    };
    if (!parsed.jti || !parsed.email || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return {
      jti: parsed.jti,
      userId: parsed.userId ?? "root-admin",
      name: parsed.name ?? parsed.email,
      email: parsed.email,
      role: parsed.role ?? "admin",
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

/**
 * Creates a signed session token and stores only the SHA-256 hash of its ID server-side.
 */
export function createSessionToken(
  userOrEmail: string | { userId?: string; name?: string; email: string; role?: UserRole },
  userAgent?: string
): string {
  const user =
    typeof userOrEmail === "string"
      ? {
          userId: "root-admin",
          name: "Administrador",
          email: userOrEmail,
          role: "admin" as UserRole,
        }
      : {
          userId: userOrEmail.userId ?? "root-admin",
          name: userOrEmail.name ?? userOrEmail.email,
          email: userOrEmail.email,
          role: userOrEmail.role ?? ("admin" as UserRole),
        };

  const now = Date.now();
  const jti = crypto.randomBytes(32).toString("hex");
  const expiresAt = now + SESSION_TTL_MS;

  const sessions = readSessions();
  sessions.push({
    idHash: sha256Hex(jti),
    userId: user.userId,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: now,
    expiresAt,
    lastSeenAt: now,
    userAgent: userAgent ? userAgent.slice(0, 120) : undefined,
  });
  writeSessions(sessions);

  const payloadBase64 = Buffer.from(
    JSON.stringify({
      jti,
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      exp: expiresAt,
    })
  ).toString("base64url");
  const signature = signPayload(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

/**
 * Verifies both HMAC signature/expiry and active server-side session state.
 */
export function verifySessionToken(token: string | undefined): UserSession | null {
  const parsed = parseAndVerifyToken(token);
  if (!parsed) return null;

  const idHash = sha256Hex(parsed.jti);
  const sessions = readSessions();
  const match = sessions.find((s) => s.idHash === idHash && s.email === parsed.email);
  if (!match) {
    return null;
  }

  return {
    userId: match.userId,
    name: match.name,
    email: match.email,
    role: match.role,
    expiresAt: match.expiresAt,
  };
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
 * Revokes all active sessions belonging to an email.
 */
export function revokeAllSessionsForEmail(email: string): number {
  const target = email.trim().toLowerCase();
  const sessions = readSessions();
  const filtered = sessions.filter((s) => s.email.toLowerCase() !== target);
  const removedCount = sessions.length - filtered.length;
  writeSessions(filtered);
  return removedCount;
}

export async function getServerSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Returns the session only if authenticated; alias preserved for existing API callers.
 */
export async function getServerAdminSession(): Promise<UserSession | null> {
  return getServerSession();
}
